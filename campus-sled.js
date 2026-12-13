/* campus-sled.js: 🛷 겨울 눈썰매장. 대덕 송촌 동네(260m)에서 12월 20일부터 2월 15일까지 주말 10~17시, 하루 한 번. 입장 8,000원.
   - 친구 하나(우정 1+)와 같이 탄다. 내려가는 길에 구간 셋(여섯 가운데 날마다 섞음)이 나오고 구간마다 자세를 고른다:
     곧은 비탈은 몸 뒤로 눕히기, 울퉁불퉁한 곳은 손잡이 꽉 잡기, 굽은 길은 안쪽으로 기울기.
   - 기록은 30초에서 맞힌 구간마다 3초 빠르고 틀린 구간마다 2초 늦다. 친구 기록은 이름과 날짜로 정해진다(23~30초).
     이기면 친구가 어묵을 사고 우정 +3, 지면 내가 사고(2,000원) 우정 +2. 21초(셋 다 맞힘)는 썰매장 최고 기록 판에 이름이 붙는다(처음 한 번 가방).
   이벤트 sled {mate, time, ftime, win, hits, n, wins}
   API: KRPG.sled = {open(), ride(mate, picks), today(), season(), friendTime(id), POSE, state}  저장 "kaist.sled.v1"  끄기 ?sled=0, 시험 ?sledany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sled=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sled.v1", ANY = /[?&]sledany=1\b/.test(location.search), PLACE = "daedeok-songchon", FEE = 8000,TREAT = 2000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const POSE = { back: ["🛌 몸을 뒤로 눕히기", "🛌 Lie back"], hold: ["✊ 손잡이 꽉 잡기", "✊ Grip the handles"], lean: ["↪️ 안쪽으로 기울기", "↪️ Lean into it"] };
  const PK = Object.keys(POSE);
  // [구간 설명, 맞는 자세]
  const SECT = [
    [["길고 곧은 비탈이 쭉 뻗어 있다.", "A long, straight slope stretches ahead."], "back"],
    [["눈이 다져져 반들반들한 내리막. 바람이 귀를 스친다.", "Packed, glassy snow on the way down. Wind whistles past your ears."], "back"],
    [["눈 둔덕이 줄지어 있다. 엉덩이가 들썩인다.", "A row of snow bumps. You bounce in your seat."], "hold"],
    [["앞 썰매가 남긴 홈 때문에 썰매가 덜컹거린다.", "Ruts left by other sleds make yours rattle."], "hold"],
    [["왼쪽으로 크게 굽은 길이다.", "A wide bend to the left."], "lean"],
    [["안전 그물 앞에서 길이 오른쪽으로 꺾인다.", "The track turns right just before the safety net."], "lean"]
  ];
  let S = { day: -1, n: 0, wins: 0, best: 0, board: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const cal = () => K.clock?.calendar || { month: 3, date: 2 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const season = () => { const c = cal(); return (c.month === 12 && c.date >= 20) || c.month === 1 || (c.month === 2 && c.date <= 15); };
    const openNow = () => ANY || (season() && (wd() === 0 || wd() === 6) && h() >= 10 && h() < 17);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const today = () => SECT.map((_, i) => i).sort((a, b) => mix(d() + ":sl:" + a) - mix(d() + ":sl:" + b)).slice(0, 3);
    const friendTime = id => 23 + mix(id + ":" + d() + ":slf") % 8;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sled_badge) K.bag.ITEMS.sled_badge = { ic: "🛷", n: ["눈썰매장 최고 기록 배지", "Sled hill record badge"], price: 0, buff: 10, d: ["21초, 썰매장 기록 판에 내 이름이 붙었다. 보면 10분 동안 XP +10%.", "21 seconds. My name is on the sled hill record board. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function ride(mate, picks) {
      if (S.day === d() || !openNow() || !near() || !friends().includes(mate) || !Array.isArray(picks) || picks.length !== 3) return null;
      if (K.wallet && K.wallet.balance() < FEE) return null;
      K.wallet?.spend?.(FEE, L("눈썰매장 입장", "Sled hill entry"));
      const sec = today(), hits = sec.map((i, k) => picks[k] === SECT[i][1]), nh = hits.filter(Boolean).length;
      const time = 30 - nh * 3 + (3 - nh) * 2, ftime = friendTime(mate), win = time < ftime;
      S.day = d(); S.n++; if (win) S.wins++; if (!S.best || time < S.best) S.best = time;
      let badge = false; if (nh === 3 && !S.board) { S.board = 1; badge = true; reg(); K.bag?.add?.("sled_badge", 1); }
      save();
      if (!win) K.wallet?.spend?.(TREAT, L("어묵 한턱", "Fish cake treat"));
      K.bonds?.add?.(mate, win ? 3 : 2, "sled");
      K.life?.add?.("fun", 18); K.life?.add?.("social", 12); K.life?.add?.("energy", -10); K.clock?.advance?.(90);
      K.rpg?.addXP?.(25 + nh * 5, L("눈썰매", "Sledding"));
      K.emit("sled", { mate, ids: [mate], time, ftime, win, hits: nh, n: S.n, wins: S.wins });
      return { time, ftime, win, hits, nh, badge, sec };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.day === d() || !openNow() || !friends().length) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "🛷", color: "#90e0ef", t: L("친구와 눈썰매 시합", "Sled race with a friend"), m: L(`${pname()} 눈썰매장, 주말 10~17시`, `Sled hill in ${pname()}, weekends 10:00-17:00`), x: q?.x, z: q?.z, place: pname(), later: true };
    });
    let dialog = null, mate = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sled"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🛷 겨울 눈썰매장", "🛷 Winter sled hill"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => { mate = null; picks = []; dialog.close(); })); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (S.n) parts.push(el("p", "sub", L(`${S.n}번 탔고 ${S.wins}번 이김, 내 최고 기록 ${S.best}초`, `Rides: ${S.n}, wins: ${S.wins}, best time ${S.best}s`)));
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 실컷 탔다. 장갑이 아직 축축하다.", "You've had your fill today. Your gloves are still damp."))); return fin(); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 눈썰매장은 12월 20일부터 2월 15일까지 주말 10~17시에 열어요.`, `The sled hill in ${pname()} is open weekends 10:00-17:00, Dec 20 to Feb 15.`))); return fin(); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("같이 탈 친구가 아직 없다. 혼자 타기엔 줄이 너무 길다.", "No friend to ride with yet. The line is too long to wait alone."))); return fin(); }
      if (!mate) {
        parts.push(el("p", null, L(`입장료 ${FEE.toLocaleString()}원. 누구와 시합할까? 지는 사람이 어묵을 산다.`, `Entry ${FEE.toLocaleString()} won. Who will you race? The loser buys fish cakes.`)));
        if (K.wallet && K.wallet.balance() < FEE) { parts.push(el("p", "sub", L("입장료가 모자라요.", "Not enough money for entry."))); return fin(); }
        fs.forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = id; picks = []; open(); }); b.dataset.mate = id; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
        return fin();
      }
      const sec = today(), s = SECT[sec[picks.length]];
      parts.push(el("p", "sub", L(`${nm(mate)}, 출발선에 나란히. 구간 ${picks.length + 1}/3`, `Side by side with ${nm(mate)} at the start. Section ${picks.length + 1}/3`)), el("p", "say", P(s[0])));
      const sh = mix(d() + ":slo:" + picks.length) % 3;
      for (let j = 0; j < 3; j++) { const k = PK[(j + sh) % 3]; const b = btn(P(POSE[k]), () => {
        picks = [...picks, k]; if (picks.length < 3) return open();
        const ps = picks, m = mate; picks = []; mate = null; const r = ride(m, ps); if (!r) return open();
        const p = el("div"); p.id = "sled-done";
        r.sec.forEach((i, n) => p.append(el("p", r.hits[n] ? "say" : "sub", `${r.hits[n] ? "✅" : "💨"} ${P(SECT[i][0])} ${r.hits[n] ? L("딱 맞는 자세였다.", "Perfect posture.") : L("썰매가 휘청, 속도가 줄었다.", "The sled wobbled and lost speed.")}`)));
        p.append(el("p", null, L(`내 기록 ${r.time}초, ${nm(m)} ${r.ftime}초.`, `My time: ${r.time}s. ${nm(m)}: ${r.ftime}s.`)));
        p.append(el("p", "say", r.win ? L(`${nm(m)}, 분하다며 어묵 두 꼬치를 사 왔다. 국물이 따뜻하다.`, `${nm(m)} grumbles and buys two fish cake skewers. The broth is warm.`) : L("졌다. 약속대로 어묵을 샀다. 그래도 둘 다 웃고 있다.", "You lost, so you buy the fish cakes as promised. You're both laughing anyway.")));
        if (r.badge) p.append(el("p", "sub", L("🛷 21초! 매표소 직원이 기록 판에 이름을 적어 주고 배지를 건넸다.", "🛷 21 seconds! The ticket staff write your name on the record board and hand you a badge.")));
        open(p);
      }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.sled = { open, ride, today, season, friendTime, POSE, SECT, get state() { return S; } };
  });
})();
