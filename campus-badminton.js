/* campus-badminton.js: 🏸 갑천 둔치 배드민턴. 도안, 관저 동네(doan-gwanjeo) 정류장 300m 안, 새벽 6~9시와 저녁 18~21시, 하루 한 경기(동호회 하루 회비 3000원).
   - 갑천 둔치 동호회가 손님을 끼워 복식을 친다. 짝은 동호회 총무님, 또는 우정 1단계 이상 친구.
   - 상대가 칠 때 몸짓을 보고 받는다: 크게 젖히면 클리어(뒤로), 뛰어오르면 스매시(막기), 들었다 멈칫하면 드롭(앞으로), 네트에 붙으면 헤어핀(걷어 올리기).
     틀리면 그 점수를 잃고, 무슨 공이었는지 알려 준다. 몸짓을 익히는 게 실력이다.
   - 한 점은 공 두세 개를 받아 내면 상대가 실수해 얻는다. 7점 먼저 내면 이긴다. 친구 짝은 경기마다 한 번 대신 받아 준다(우정 +1, why "badminton").
   - 세 번 이기면 동호회가 조끼를 준다(가방 club_vest).
   이벤트 badminton {win, me, them, mate, n, wins}
   API: KRPG.badminton = {open(), start(mate), hit(ans), SHOTS, state}  저장 "kaist.badminton.v1"  끄기 ?badminton=0, 시험 ?badmintonany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]badminton=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.badminton.v1", ANY = /[?&]badmintonany=1\b/.test(location.search), PLACE = "doan-gwanjeo", FEE = 3000, GOAL = 7;
  // id, 공 이름, 상대 몸짓, 맞는 받기
  const SHOTS = [
    ["clear", ["클리어", "Clear"], ["상대가 몸을 활처럼 크게 젖힌다.", "Your opponent arches back like a bow."], "back"],
    ["smash", ["스매시", "Smash"], ["상대가 훌쩍 뛰어오른다.", "Your opponent leaps up."], "block"],
    ["drop", ["드롭", "Drop shot"], ["상대가 라켓을 크게 들었다가 살짝 멈칫한다.", "Your opponent raises the racket high, then hesitates."], "front"],
    ["net", ["헤어핀", "Net shot"], ["상대가 네트 앞으로 바짝 붙는다.", "Your opponent creeps right up to the net."], "lift"]
  ];
  const ANS = [["back", "⬆️", ["뒤로 물러나 받기", "Step back"]], ["block", "🛡️", ["라켓 세워 막기", "Block"]], ["front", "⬇️", ["앞으로 달려가기", "Rush forward"]], ["lift", "🔼", ["높이 걷어 올리기", "Lift it high"]]];
  let S = { day: -1, n: 0, wins: 0, vest: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("도안", "Doan");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 6 && h() < 9) || (h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { const I = K.bag?.ITEMS; if (I && !I.club_vest) I.club_vest = { ic: "🦺", n: ["갑천 동호회 조끼", "Gapcheon club vest"], price: 0, buff: 10, d: ["등에 '갑천 셔틀콕'이라고 적힌 동호회 조끼. 입으면 10분 동안 XP +10%.", "A club vest that says 'Gapcheon Shuttlecocks' on the back. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const shotOf = c => SHOTS[mix(`${d()}:${S.n}:${c.me}:${c.them}:${c.k}`) % SHOTS.length];
    const lenOf = c => 2 + (mix(`${d()}:${S.n}:${c.me}:${c.them}:len`) % 2);
    function serve(c) { c.k = 0; c.len = lenOf(c); c.shot = shotOf(c)[0]; }
    function start(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE, L("배드민턴 동호회 회비", "Badminton club fee"))) return null;
      S.day = d(); S.cur = { mate: mate || null, me: 0, them: 0, save: mate ? 1 : 0, k: 0, len: 2, shot: null };
      serve(S.cur); save();
      return S.cur;
    }
    function hit(ans) {
      const c = S.cur; if (!c || !ANS.some(a => a[0] === ans)) return null;
      const s = SHOTS.find(x => x[0] === c.shot);
      let r;
      if (s[3] === ans) {
        c.k++;
        if (c.k >= c.len) { c.me++; r = { ok: true, point: "me" }; serve(c); }
        else { c.shot = shotOf(c)[0]; r = { ok: true }; }
      } else if (c.save > 0) {
        c.save--; c.k++;
        if (c.mate) K.bonds?.add?.(c.mate, 1, "badminton");
        r = { ok: true, saved: true, was: s[0], mate: c.mate };
        if (c.k >= c.len) { c.me++; r.point = "me"; serve(c); } else c.shot = shotOf(c)[0];
      } else { c.them++; r = { ok: false, point: "them", was: s[0] }; serve(c); }
      save();
      if (c.me >= GOAL || c.them >= GOAL) r.end = finish();
      return r;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++;
      const win = c.me >= GOAL;
      if (win) S.wins++;
      let vest = false;
      if (S.wins >= 3 && !S.vest) { S.vest = 1; vest = true; reg(); K.bag?.add?.("club_vest", 1); }
      save();
      K.clock?.advance?.(40);
      K.life?.add?.("fun", 10); K.life?.add?.("energy", -15);
      K.rpg?.addXP?.(win ? 40 : 20, L("갑천 배드민턴", "Gapcheon badminton"));
      K.emit("badminton", { win, me: c.me, them: c.them, mate: c.mate, n: S.n, wins: S.wins });
      return { win, me: c.me, them: c.them, vest };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "badminton"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🏸 갑천 둔치 배드민턴", "🏸 Riverside badminton on the Gapcheon")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function render(r) {
      const c = S.cur, parts = [];
      if (r) {
        const m = el("p", "say");
        if (r.saved) m.textContent = L(`놓칠 뻔한 공(${P(SHOTS.find(x => x[0] === r.was)[1])}), ${nm(r.mate)}, 몸을 날려 대신 받아 냈다!`, `${nm(r.mate)} dives and saves the ${P(SHOTS.find(x => x[0] === r.was)[1]).toLowerCase()} for you!`);
        else if (!r.ok) { const s = SHOTS.find(x => x[0] === r.was); m.textContent = L(`방금 공은 ${P(s[1])}. ${P(s[2])} 그럴 땐 ${P(ANS.find(a => a[0] === s[3])[2])}.`, `It was a ${P(s[1]).toLowerCase()}. ${P(s[2])} That calls for: ${P(ANS.find(a => a[0] === s[3])[2]).toLowerCase()}.`); }
        else m.textContent = r.point ? L("상대가 네트에 걸렸다. 우리 점수!", "Into the net on their side. Our point!") : L("받아 넘겼다.", "Returned.");
        if (r.end) {
          m.id = "badminton-end";
          m.textContent += " " + (r.end.win ? L(`${r.end.me} 대 ${r.end.them}, 이겼다! 회장님이 "또 와요" 하며 물을 건넨다.`, `${r.end.me} to ${r.end.them}, we won! The club president hands you water: "Come again."`) : L(`${r.end.me} 대 ${r.end.them}, 졌다. "몸짓 보는 눈이 늘었네" 하며 어깨를 두드려 준다.`, `${r.end.me} to ${r.end.them}, we lost. "Your eye for their moves is getting better," someone says, patting your shoulder.`));
          if (r.end.vest) m.textContent += " " + L("세 번째 승리 기념으로 동호회 조끼를 받았다.", "For your third win, the club gives you a vest.");
        }
        parts.push(m);
      }
      if (c) {
        parts.push(el("p", "sub", L(`우리 ${c.me} : ${c.them} 상대, 7점 먼저`, `Us ${c.me} : ${c.them} them, first to 7`) + (c.mate ? L(`, 짝 ${nm(c.mate)}`, `, partner ${nm(c.mate)}`) : L(", 짝 총무님", ", partner: club treasurer"))));
        const t = el("p", null, P(SHOTS.find(x => x[0] === c.shot)[2])); t.id = "badminton-tell"; parts.push(t);
        ANS.forEach(a => { const b = btn(`${a[1]} ${P(a[2])}`, () => render(hit(a[0]))); b.dataset.ans = a[0]; parts.push(b); });
      } else if (!r?.end) {
        if (!near()) parts.push(el("p", null, L(`${pname()} 갑천 둔치 코트에서 쳐요. 새벽 6~9시, 저녁 18~21시.`, `Played on the riverside courts near ${pname()}. 06:00-09:00 and 18:00-21:00.`)));
        else if (!openNow()) parts.push(el("p", null, L("동호회는 새벽 6~9시, 저녁 18~21시에 나와요.", "The club plays 06:00-09:00 and 18:00-21:00.")));
        else if (S.day === d()) parts.push(el("p", null, L("오늘은 한 경기 했어요. 팔이 뻐근하다.", "You've played your game today. Your arm aches.")));
        else {
          parts.push(el("p", null, L(`동호회 회장님이 손짓한다. "복식 한 자리 비는데, 같이 칠래요? 하루 회비 ${FEE}원."`, `The club president waves you over: "We're one short for doubles. Join us? ₩${FEE} for the day."`)));
          parts.push(el("p", "sub", L("상대 몸짓을 보고 받으세요. 틀리면 무슨 공이었는지 알려 줘요.", "Read your opponent's body language. Miss, and you'll learn what the shot was.")));
          const go = btn(L("🏸 총무님과 짝", "🏸 Partner with the club treasurer"), () => { if (start(null)) render(); }); go.dataset.mate = ""; parts.push(go);
          friends().forEach(id => { const b = btn(L(`🏸 짝: ${nm(id)}`, `🏸 Partner with ${nm(id)}`), () => { if (start(id)) render(); }); b.dataset.mate = id; parts.push(b); });
        }
        parts.push(el("p", "sub", L(`${S.n}경기 ${S.wins}승`, `${S.n} games, ${S.wins} wins`)));
      }
      frame(parts);
    }
    const open = () => render();
    K.badminton = { open, start, hit, SHOTS, get state() { return S; } };
  });
})();
