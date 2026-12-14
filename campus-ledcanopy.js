/* campus-ledcanopy.js: 💡 은행동 LED 천장 거리, 오늘 밤 그림 살리기. 대흥, 은행, 선화 동네(daeheung-eunhaeng-seonhwa) 정류장 300m 안, 금토 18~22시, 주마다 한 번.
   - 지붕처럼 덮인 LED 화면의 오늘 밤 그림 파일이 깨졌다. 남은 건 줄마다, 칸마다 켜진 묶음 길이(네모 로직 단서)뿐. 관리실 기사님을 도와 그림 셋을 되살린다.
   - 그림은 8x6. 칸을 눌러 켜고 끈다. "켜 보기"를 누르면 맞는지 본다. 틀리면 안 맞는 줄 수를 알려 준다. 그림마다 처음에 맞히면 2점, 그 뒤면 1점.
   - 그림 일곱 가운데 셋을 그 주 씨앗으로 고른다(모두 답이 하나뿐인 것만, /tmp/nono.py로 확인).
   - 수고비 15,000원 + 점수 x 1,000원. 6점이면 별. 친구(우정 1단계)와 오면 그림마다 한 줄을 미리 켜 준다. 우정 +2, 별이면 +3(why ledcanopy).
   - runs(s), clues(pic), ok(pic, grid) 순수 함수.
   이벤트 ledCanopy {pts, star, pay, pics, friend, first}
   API: KRPG.ledCanopy = {open(), start(friend), tap(x,y), check(), cur(), runs, clues, ok, PICS, picsOf, state}  저장 "kaist.ledcanopy.v1"  끄기 ?ledcanopy=0, 시험 ?ledcanopyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ledcanopy=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ledcanopy.v1", ANY = /[?&]ledcanopyany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", W = 8, H = 6, BASE = 15000;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const PICS = {
    heart: [["하트", "Heart"], ["01100110", "11111111", "11111111", "01111110", "00111100", "00011000"]],
    duck: [["오리", "Duck"], ["00110000", "01111000", "00110011", "00111111", "00111110", "00011100"]],
    bus: [["시내버스", "City bus"], ["11111110", "10010011", "10010011", "11111111", "11111111", "01100110"]],
    tree: [["성탄 나무", "Holiday tree"], ["00011000", "00111100", "01111110", "00111100", "11111111", "00011000"]],
    rocket: [["로켓", "Rocket"], ["00011000", "00111100", "00111100", "00111100", "01111110", "01011010"]],
    cat: [["고양이", "Cat"], ["10000010", "11000110", "11111110", "10111010", "11111110", "01111100"]],
    note: [["음표", "Music note"], ["00011110", "00010010", "00010010", "01110010", "11110110", "01100110"]],
  };
  const runs = s => { const r = s.split("0").filter(Boolean).map(x => x.length); return r.length ? r : [0]; };
  const col = (rows, x) => rows.map(r => r[x]).join("");
  const clues = key => { const g = PICS[key][1]; return { rows: g.map(runs), cols: [...Array(W).keys()].map(x => runs(col(g, x))) }; };
  // grid: 줄 문자열 여섯. 단서가 모두 맞으면 참(답이 하나뿐이라 그림과 같음)
  const ok = (key, grid) => { const c = clues(key); return grid.every((r, y) => runs(r) + "" === c.rows[y] + "") && c.cols.every((cc, x) => runs(col(grid, x)) + "" === cc + ""); };
  const badLines = (key, grid) => { const c = clues(key); return grid.filter((r, y) => runs(r) + "" !== c.rows[y] + "").length + c.cols.filter((cc, x) => runs(col(grid, x)) + "" !== cc + "").length; };
  const picsOf = seed => Object.keys(PICS).sort((a, b) => mix(seed + a) - mix(seed + b)).slice(0, 3);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("은행동", "Eunhaeng-dong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5 || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const blank = (key, friend) => { const g = Array(H).fill("0".repeat(W)); if (friend) { const y = mix(key + friend) % H; g[y] = PICS[key][1][y]; } return g; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const pics = picsOf(wk());
      S.cur = { pics, i: 0, grid: blank(pics[0], friend), tries: 0, pts: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x, y) {
      const c = S.cur; if (!c || !(x >= 0 && x < W && y >= 0 && y < H)) return null;
      const r = c.grid[y]; c.grid[y] = r.slice(0, x) + (r[x] === "1" ? "0" : "1") + r.slice(x + 1); save(); return c.grid[y][x];
    }
    function check() {
      const c = S.cur; if (!c) return null;
      const key = c.pics[c.i]; c.tries++; K.clock?.advance?.(4);
      if (!ok(key, c.grid)) { save(); return { ok: false, bad: badLines(key, c.grid) }; }
      const got = c.tries === 1 ? 2 : 1; c.pts += got;
      const res = { ok: true, key, got };
      c.i++; c.tries = 0;
      if (c.i >= c.pics.length) { res.end = finish(); return res; }
      c.grid = blank(c.pics[c.i], c.friend); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const star = c.pts === 6, pay = BASE + c.pts * 1000;
      S.n++; if (star) S.stars++;
      S.last = { day: d(), pts: c.pts, star, pay, pics: c.pics, friend: c.friend }; save();
      K.wallet?.earn?.(pay, L("LED 천장 거리 그림 살리기", "LED canopy picture fix"));
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "ledcanopy");
      K.rpg?.addXP?.(30 + c.pts * 8 + (star ? 15 : 0), L("LED 천장 거리", "LED canopy street"));
      K.life?.add?.("fun", 3);
      K.emit("ledCanopy", { pts: c.pts, star, pay, pics: c.pics, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ledcanopy"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💡 LED 천장 거리", "💡 LED canopy street")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const key = c.pics[c.i], cl = clues(key);
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:52px repeat(${W},1fr);gap:2px;max-width:340px;margin:6px 0;font-size:11px`;
      g.append(el("span"));
      cl.cols.forEach(cc => { const s = el("span", null, cc.join("\n")); s.style.cssText = "white-space:pre;text-align:center;align-self:end;line-height:1.1;color:#fde68a"; g.append(s); });
      for (let y = 0; y < H; y++) {
        const s = el("span", null, cl.rows[y].join(" ")); s.style.cssText = "align-self:center;text-align:right;padding-right:4px;color:#fde68a"; g.append(s);
        for (let x = 0; x < W; x++) {
          const on = c.grid[y][x] === "1";
          const b = btn("", () => { tap(x, y); open(); }); b.dataset.x = x; b.dataset.y = y;
          b.style.cssText = `min-width:0;min-height:34px;padding:0;background:${on ? "#facc15" : "#1e293b"};box-shadow:${on ? "0 0 8px #fde047" : "none"}`;
          g.append(b);
        }
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`그림 ${c.i + 1}/3. 줄 옆과 칸 위 숫자는 켜진 칸이 이어진 길이예요. 지금 ${c.pts}점.`, `Picture ${c.i + 1}/3. The numbers are the lengths of lit runs in each row and column. Score so far: ${c.pts}.`)));
        if (c.friend && c.i === 0 && !c.tries) parts.push(el("p", "letter", L(`${nm(c.friend)}: "한 줄은 내가 기억해. 거기서부터 풀어 보자. 8이면 그 줄은 다 켜는 거야."`, `${nm(c.friend)}: "I remember one row. Start from there. An 8 means the whole row is lit."`)));
        parts.push(board(c));
        const go = btn(L("💡 켜 보기", "💡 Light it up"), () => {
          const z = check();
          if (!z.ok) note = L(`화면 몇 군데가 어긋났다. 단서와 안 맞는 줄이 ${z.bad}개.`, `Parts of the canopy look off. ${z.bad} lines don't match their clues.`);
          else if (z.end) note = L(`마지막 그림까지 켜졌다! 거리 사람들이 고개를 든다. 수고비 ${z.end.pay.toLocaleString()}원${z.end.star ? ", 별 하나!" : "."}`, `The last picture lights up! People on the street look up. Paid ${z.end.pay.toLocaleString()} won${z.end.star ? ", plus a star!" : "."}`);
          else note = L(`${PICS[z.key][0][0]} 그림이 천장에 떴다! (${z.got}점)`, `The ${PICS[z.key][0][1].toLowerCase()} lights up overhead! (${z.got} pts)`);
          open();
        }); go.dataset.check = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`살린 밤 ${S.n}번, 별 ${S.stars}개`, `${S.n} nights fixed, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`금토 18~22시, ${pname()} LED 천장 거리 관리실에서 일손을 찾아요.`, `Fri and Sat 18:00-22:00, the LED canopy office in ${pname()} needs a hand.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 그림은 살렸어요. 오늘 밤도 천장이 반짝인다.", "You saved this week's pictures. The canopy is twinkling tonight."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("관리실은 18~22시에 불이 켜져 있어요.", "The office is lit from 18:00 to 22:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 LED 천장 거리로 가요. 버스로 갈 수 있어요.`, `Head to the LED canopy street near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("관리실 기사님: \"오늘 밤 그림 파일이 깨졌어요. 남은 건 줄마다 몇 칸 켜지는지 적은 표뿐. 이거 맞춰 줄 수 있어요?\"", "The office technician: \"Tonight's picture files are corrupted. All that's left is a sheet of how many lights run in each line. Can you rebuild them?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔧 관리실 들어가기", "🔧 Into the office"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔆", color: "#fde047", t: L("LED 천장 그림 살리는 중", "Fixing the LED canopy"), m: L(`그림 ${S.cur.i + 1}/3`, `Picture ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🔆", color: "#fde047", t: L("LED 천장 거리 일손", "LED canopy street gig"), m: L(`금토 18~22시, ${pname()}`, `Fri and Sat 18:00-22:00, ${pname()}`), go: open, later: h() < 15 };
    });
    K.ledCanopy = { open, start, tap, check, cur, runs, clues, ok, PICS, picsOf, get state() { return S; } };
  });
})();
