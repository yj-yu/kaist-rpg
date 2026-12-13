/* campus-clawgame.js: 🧸 유성 인형뽑기. 유성 도심(yuseong-center) 정류장 300m 안, 11~24시. 한 판 1000원, 하루 열 판까지.
   - 기계 셋 가운데 하나를 고른다. 기계마다 집게 힘이 다르다(날마다 섞임, 겉으로는 모름). 같은 기계에서 두 번 놓치면 옆에서 보던 단골이 귀띔한다.
   - 집게가 아홉 칸을 왔다 갔다 한다. "멈춤"을 누르면 그 칸으로 내려간다. 인형 바로 위면 잘 잡히고, 한 칸 어긋나면 가끔, 그보다 멀면 허탕.
   - 인형 여섯 가지(거위, 오리, 너구리, 별 쿠션, 붕어빵, 버스). 가방에 들어가고 친구에게 줄 수 있다. 여섯 다 모으면 칭호.
   이벤트 clawGame {got, kind, tries, n, kinds, firstAll}
   API: KRPG.clawGame = {open(), pick(m), drop(pos), stop(), MACHINES, DOLLS, state}  저장 "kaist.clawgame.v1"  끄기 ?clawgame=0, 시험 ?clawgameany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]clawgame=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.clawgame.v1", ANY = /[?&]clawgameany=1\b/.test(location.search), PLACE = "yuseong-center", COST = 1000, MAX = 10, SLOTS = 9;
  const DOLLS = [["goose", "🪿", ["거위 인형", "Goose plush"]], ["duck", "🦆", ["오리 인형", "Duck plush"]], ["raccoon", "🦝", ["너구리 인형", "Raccoon plush"]], ["star", "⭐", ["별 쿠션", "Star cushion"]], ["bungeo", "🐟", ["붕어빵 인형", "Fish-bun plush"]], ["bus", "🚌", ["버스 인형", "Bus plush"]]];
  const MACHINES = [["🟥", ["빨간 기계", "Red machine"]], ["🟦", ["파란 기계", "Blue machine"]], ["🟩", ["초록 기계", "Green machine"]]];
  let S = { day: -1, plays: 0, n: 0, got: {}, miss: {}, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  S.cur = null;
  const save = () => { try { const c = S.cur; S.cur = null; localStorage.setItem(KEY, JSON.stringify(S)); S.cur = c; } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("유성", "Yuseong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || h() >= 11;
    const reg = () => { const I = K.bag?.ITEMS; if (!I) return; for (const [id, ic, n] of DOLLS) if (!I["claw_" + id]) I["claw_" + id] = { ic, n, price: 0, buff: 5, d: ["유성 오락실에서 뽑은 인형. 들고 있으면 10분 동안 XP +5%. 친구에게 주면 좋아한다.", "Won at a Yuseong arcade. +5% XP for 10 min while held. Friends love getting one."] }; };
    setTimeout(reg, 0);
    // 기계 힘: 날마다 하나는 헐겁고(0.85), 하나는 보통(0.6), 하나는 빡빡(0.3)
    const grip = m => [0.85, 0.6, 0.3][(mix(d() + ":claw") + m) % 3];
    const roll = k => (mix(`${d()}:${S.plays}:${k}`) % 1000) / 1000;
    const today = () => { if (S.day !== d()) { S.day = d(); S.plays = 0; S.miss = {}; save(); } };
    function pick(m) {
      today();
      if (!MACHINES[m] || !near() || !openNow()) return null;
      const dolls = [0, 1, 2].map(i => ({ pos: 1 + (mix(`${d()}:${m}:p${i}:${S.n}`) % 7), kind: DOLLS[mix(`${d()}:${m}:k${i}:${S.n}`) % DOLLS.length][0] }));
      S.cur = { m, dolls, pos: 0, dir: 1 };
      return S.cur;
    }
    function drop(pos) {
      today();
      const c = S.cur; if (!c || S.plays >= MAX || !(pos >= 0 && pos < SLOTS)) return null;
      if (K.wallet && !K.wallet.spend(COST, L("인형뽑기", "Claw machine"))) return { broke: true };
      S.plays++;
      const near0 = c.dolls.find(x => x.pos === pos), near1 = c.dolls.find(x => Math.abs(x.pos - pos) === 1);
      const g = grip(c.m), r = roll("g");
      let got = null;
      if (near0 && r < g) got = near0;
      else if (!near0 && near1 && r < g * 0.3) got = near1;
      const had = Object.keys(S.got).length;
      if (got) {
        S.got[got.kind] = (S.got[got.kind] || 0) + 1; S.n++; S.miss[c.m] = 0; reg(); K.bag?.add?.("claw_" + got.kind, 1);
        c.dolls = c.dolls.filter(x => x !== got);
        K.rpg?.addXP?.(10, L("인형뽑기", "Claw machine"));
      } else S.miss[c.m] = (S.miss[c.m] || 0) + 1;
      save();
      K.life?.add?.("fun", 4);
      const kinds = Object.keys(S.got).length;
      K.emit("clawGame", { got: !!got, kind: got?.kind || null, tries: S.plays, n: S.n, kinds, firstAll: had < 6 && kinds === 6 });
      return { got: got?.kind || null, close: !!near0 || !!near1, hint: S.miss[c.m] >= 2 ? grip(c.m) : null };
    }
    const stop = () => (S.cur ? drop(S.cur.pos) : null);

    let dialog = null, timer = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "clawgame"; document.body.append(dialog); dialog.addEventListener("close", () => { clearInterval(timer); timer = null; }); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🧸 유성 인형뽑기", "🧸 Yuseong claw machines")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const dollIc = k => DOLLS.find(x => x[0] === k)[1];
    function play(msg) {
      const c = S.cur; if (!c) return open();
      clearInterval(timer);
      const parts = [];
      if (msg) parts.push(msg);
      parts.push(el("p", "sub", L(`${MACHINES[c.m][0]} ${P(MACHINES[c.m][1])}, 오늘 ${S.plays}/${MAX}판, 한 판 ${COST}원`, `${MACHINES[c.m][0]} ${P(MACHINES[c.m][1])}, ${S.plays}/${MAX} plays today, ₩${COST} each`)));
      const claw = el("div"), pile = el("div");
      claw.id = "clawgame-claw"; claw.style.cssText = pile.style.cssText = "display:grid;grid-template-columns:repeat(9,1fr);text-align:center;font-size:22px";
      for (let i = 0; i < SLOTS; i++) { claw.append(el("span", null, i === c.pos ? "🪝" : " ")); pile.append(el("span", null, c.dolls.find(x => x.pos === i) ? dollIc(c.dolls.find(x => x.pos === i).kind) : "▫️")); }
      parts.push(claw, pile);
      const go = btn(L("⏹ 멈춤", "⏹ Stop"), () => { clearInterval(timer); const r = stop(); if (!r) return play(); if (r.broke) return play(el("p", "say", L("지갑이 비었다.", "Your wallet's empty."))); const m = el("p", "say"); m.id = "clawgame-last";
        m.textContent = r.got ? L(`잡았다! ${dollIc(r.got)} 출구로 툭.`, `Got it! ${dollIc(r.got)} drops into the chute.`) : r.close ? L("들렸다가… 떨어졌다. 아깝다.", "Lifted… and dropped. So close.") : L("허공을 쥐었다.", "The claw grabs air.");
        if (r.hint != null) m.textContent += " " + (r.hint >= .8 ? L("단골: \"그 기계 오늘 집게 힘 좋아. 계속 해.\"", "Regular: \"That one's got a strong grip today. Keep going.\"") : r.hint >= .5 ? L("단골: \"그 기계는 보통이야. 정확히 위에서만.\"", "Regular: \"That one's average. Only dead center works.\"") : L("단골: \"그거 오늘 집게 약해. 다른 거 해.\"", "Regular: \"That one's weak today. Try another.\""));
        if (!c.dolls.length) S.cur = pick(c.m) || null;
        play(m); });
      go.id = "clawgame-stop"; go.disabled = S.plays >= MAX;
      parts.push(go, btn(L("↩ 다른 기계", "↩ Another machine"), () => { S.cur = null; open(); }));
      parts.push(el("p", "sub", L("모은 인형: ", "Collected: ") + DOLLS.map(x => (S.got[x[0]] ? x[1] : "▫️")).join(" ")));
      frame(parts);
      if (S.plays < MAX) timer = setInterval(() => { c.pos += c.dir; if (c.pos <= 0 || c.pos >= SLOTS - 1) c.dir *= -1; const sp = claw.children; for (let i = 0; i < SLOTS; i++) sp[i].textContent = i === c.pos ? "🪝" : " "; }, 260);
    }
    function open() {
      today();
      if (S.cur) return play();
      const parts = [];
      if (!near()) parts.push(el("p", null, L(`${pname()} 오락실 거리에 있어요. 11~24시.`, `On the arcade street near ${pname()}. 11:00-24:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("11시에 문을 열어요.", "Opens at 11:00.")));
      else if (S.plays >= MAX) parts.push(el("p", null, L("오늘은 열 판 다 했어요. 지갑을 지키자.", "Ten plays done today. Protect the wallet.")));
      else {
        parts.push(el("p", null, L("기계 셋이 반짝인다. 어느 쪽이 오늘 잘 잡힐까?", "Three machines blink. Which one's generous today?")));
        MACHINES.forEach((x, i) => { const b = btn(`${x[0]} ${P(x[1])}`, () => { if (pick(i)) play(); }); b.dataset.machine = i; parts.push(b); });
      }
      parts.push(el("p", "sub", L("모은 인형: ", "Collected: ") + DOLLS.map(x => (S.got[x[0]] ? x[1] : "▫️")).join(" ") + ` (${Object.keys(S.got).length}/6)`));
      frame(parts);
    }
    K.clawGame = { open, pick, drop, stop, grip, MACHINES, DOLLS, get state() { return S; } };
  });
})();
