/* campus-hoops.js: 🏀 3대3 길거리 농구. 매일 16~21시 캠퍼스 농구장(OSM pitch 가운데 종목 basketball, 캠퍼스 안이나 경계 80m 안, 20m)에서 처음 보는 팀과 7점 내기 한 판. 하루 한 번.
   - 우리 공: 수비 모양을 읽고 돌파, 슛(2점), 패스 가운데 고른다. 바짝 붙으면 돌파, 물러서면 슛, 도움 수비가 오면 패스가 맞다.
     맞게 읽으면 80%, 아니면 35%로 들어간다(체력 단계마다 +5%, 최대 +15%, 같이 뛰는 친구 한 명마다 +5%).
   - 상대 공: 상대 몸짓(낮게 웅크림 = 돌파, 슛 자세 = 슛, 동료를 힐끔 = 패스)을 읽고 물러서기, 붙기, 패스 길 막기. 맞으면 상대 20%, 틀리면 75%.
   - 7점 먼저(또는 스무 번 공격 뒤 앞선 팀). 우정 1단계 이상 친구 둘까지 같이 뛴다: 이기면 우정 +3, 지면 +1(why "hoops").
   이벤트 hoops {win, us, them, mates, reads}
   API: KRPG.hoops = {open(), start(mates), play(k), defend(k), courts(), TELLS, state}  저장 "kaist.hoops.v1"  끄기 ?hoops=0, 시험 ?hoopsany=1, ?hoopsluck=1(맞게 읽으면 늘 성공, 틀리면 늘 실패) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hoops=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.hoops.v1", ANY = /[?&]hoopsany=1\b/.test(location.search), LUCK = /[?&]hoopsluck=1\b/.test(location.search), WIN = 7, MAXP = 20;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // 우리 공일 때 수비 모양 → 맞는 공격
  const READS = {
    tight: [["수비가 코앞까지 바짝 붙었다.", "The defender is right up in your face."], "drive"],
    sag: [["수비가 한 발 물러서서 돌파만 막는다.", "The defender sags off a step, guarding the drive."], "shoot"],
    help: [["옆 수비가 도와주러 몰려온다. 동료가 비었다.", "A help defender slides over. Your teammate is open."], "pass"]
  };
  const ACTS = { drive: ["🏃 돌파", "🏃 Drive"], shoot: ["🎯 슛 (2점)", "🎯 Shoot (2 pts)"], pass: ["🤝 패스", "🤝 Pass"] };
  // 상대 공일 때 몸짓 → 그 공격, 그걸 막는 수비
  const TELLS = {
    drive: [["상대가 공을 낮게 잡고 어깨를 숙인다.", "Their ball handler drops low and dips a shoulder."], "back"],
    shoot: [["상대가 슛 자세를 고쳐 잡는다.", "Their shooter squares up."], "close"],
    pass: [["상대가 동료 쪽을 힐끔 본다.", "Their ball handler glances at a teammate."], "lane"]
  };
  const DEF = { back: ["↩️ 물러서서 길 막기", "↩️ Step back, wall the drive"], close: ["✋ 바짝 붙기", "✋ Close out tight"], lane: ["🚧 패스 길 막기", "🚧 Jump the passing lane"] };
  const RIVALS = [["새벽 슈터들", "Dawn Shooters"], ["기숙사 4층", "Dorm Fourth Floor"], ["대학원 연구실 B팀", "Grad Lab Team B"], ["농구 동아리 신입", "Hoops Club Rookies"]];
  let S = { day: -1, cur: null, n: 0, wins: 0, streak: 0, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    let list = null;
    function courts() {
      if (list?.length) return list;
      const D = K.D, KP = window.KaistProps, RD = window.KaistRoadData; list = [];
      if (!D?.a || !RD?.forArea) return list;
      // 캠퍼스 경계 바로 밖(80m 안) 코트도 넣는다(OSM에서 캠퍼스 안 코트는 종목이 비어 있는 경우가 많다)
      const cp = D.campus?.[0] || [], bx = cp.length ? [Math.min(...cp.map(p => p[0])) - 80, Math.max(...cp.map(p => p[0])) + 80, Math.min(...cp.map(p => p[1])) - 80, Math.max(...cp.map(p => p[1])) + 80] : null;
      const near = (x, z) => !!bx && x >= bx[0] && x <= bx[1] && z >= bx[2] && z <= bx[3];
      for (const a of D.a) {
        if (a.t !== "pitch" || !a.p || a.p.length < 3) continue;
        if (!String((RD.forArea(a) || {}).sport || "").split(";").includes("basketball")) continue;
        let x = 0, z = 0; for (const p of a.p) { x += p[0]; z += p[1]; } x /= a.p.length; z /= a.p.length;
        if (KP?.onCampus && !KP.onCampus(K, x, z) && !near(x, z)) continue;
        list.push({ x, z });
      }
      return list;
    }
    const nearCourt = () => { if (ANY) return courts()[0] || { x: 0, z: 0 }; const p = K.player?.pos; if (!p) return null; return courts().find(c => Math.hypot(c.x - p.x, c.z - p.z) < 20) || null; };
    const openNow = () => ANY || (h() >= 16 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const roll = (c, tag) => (mix(c.seed + ":" + c.poss + ":" + tag) % 1000) / 1000;
    const strBonus = () => Math.min(3, K.skills?.statLv?.("str") || 0) * 0.05;
    function pickRead(c) { const ks = Object.keys(READS); return ks[mix(c.seed + ":r" + c.poss) % 3]; }
    function pickTell(c) { const ks = Object.keys(TELLS); return ks[mix(c.seed + ":t" + c.poss) % 3]; }

    function start(mates) {
      if (S.cur || S.day === d() || !openNow() || !nearCourt()) return null;
      const fs = friends(); mates = (mates || []).filter(id => fs.includes(id)).slice(0, 2);
      S.day = d();
      S.cur = { seed: "hoops:" + d(), poss: 0, us: 0, them: 0, ours: true, mates, reads: 0, rival: mix("rv:" + d()) % RIVALS.length, log: null };
      S.cur.read = pickRead(S.cur); save();
      return S.cur;
    }
    function play(k) {
      const c = S.cur; if (!c || !c.ours || !ACTS[k]) return null;
      const right = READS[c.read][1] === k; if (right) c.reads++;
      const p = LUCK ? (right ? 1 : 0) : Math.min(.95, (right ? .8 : .35) + strBonus() + c.mates.length * .05);
      const ok = roll(c, "o") < p, pts = ok ? (k === "shoot" ? 2 : 1) : 0;
      c.us += pts; c.log = { side: "us", k, ok, pts, right }; c.poss++; c.ours = false; c.tell = pickTell(c);
      save(); return after();
    }
    function defend(k) {
      const c = S.cur; if (!c || c.ours || !DEF[k]) return null;
      const right = TELLS[c.tell][1] === k; if (right) c.reads++;
      const p = LUCK ? (right ? 0 : 1) : (right ? .2 : .75);
      const ok = roll(c, "t") < p, pts = ok ? (c.tell === "shoot" ? 2 : 1) : 0;
      c.them += pts; c.log = { side: "them", k: c.tell, ok, pts, right }; c.poss++; c.ours = true; c.read = pickRead(c);
      save(); return after();
    }
    function after() {
      const c = S.cur;
      const done = c.us >= WIN || c.them >= WIN || (c.poss >= MAXP && c.us !== c.them && c.ours);
      if (!done) return c;
      const win = c.us > c.them;
      S.cur = null; S.n++; if (win) { S.wins++; S.streak++; } else S.streak = 0; S.best = Math.max(S.best, S.streak);
      S.last = { day: d(), win, us: c.us, them: c.them, mates: c.mates }; save();
      for (const id of c.mates) K.bonds?.add?.(id, win ? 3 : 1, "hoops");
      K.rpg?.addXP?.(win ? 45 : 20, L("3대3 농구", "3-on-3 basketball"));
      K.life?.add?.("energy", -12); K.life?.add?.("fun", win ? 10 : 5);
      K.emit("hoops", { win, us: c.us, them: c.them, mates: c.mates, reads: c.reads });
      return { done: true, win, us: c.us, them: c.them, mates: c.mates, log: c.log, rival: c.rival };
    }

    let dialog = null, pickM = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hoops"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏀 3대3 길거리 농구", "🏀 3-on-3 street ball")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    const logLine = g => !g ? null : g.side === "us"
      ? (g.ok ? (g.k === "shoot" ? L("철썩! 2점.", "Swish! Two points.") : g.k === "drive" ? L("수비를 제치고 레이업. 1점.", "Blew past for the layup. One point.") : L("빈 동료에게 패스, 가볍게 1점.", "Kick to the open teammate, easy point.")) : L("림을 맞고 튀어 나왔다.", "Off the rim."))
      : (g.ok ? L(`상대가 ${g.pts}점을 넣었다.`, `They score ${g.pts}.`) : g.right ? L("읽었다! 공을 쳐 냈다.", "Read it! You knock the ball away.") : L("상대가 놓쳤다. 운이 좋았다.", "They miss. Lucky."));
    function endView(r) {
      const parts = [el("p", "say", logLine(r.log))];
      parts.push(el("p", null, r.win ? L(`${r.us} 대 ${r.them}, 이겼다! '${P(RIVALS[r.rival])}' 팀이 한 판 더 하자고 조른다.`, `${r.us}-${r.them}, you win! Team '${P(RIVALS[r.rival])}' begs for a rematch.`) : L(`${r.us} 대 ${r.them}, 졌다. 손바닥이 얼얼하다. 내일 또 오자.`, `${r.us}-${r.them}, you lose. Palms stinging. Come back tomorrow.`)));
      if (r.mates.length) parts.push(el("p", "sub", L(`${jo(r.mates.map(nm).join(", "), "과", "와")} 편의점 앞에서 이온음료를 나눠 마셨다.`, `Shared sports drinks with ${r.mates.map(nm).join(", ")} outside the convenience store.`)));
      frame(parts);
    }
    function open() {
      const c = S.cur, parts = [];
      if (!c) {
        if (S.day === d()) { parts.push(el("p", null, S.last ? L(`오늘은 한 판 했어요. ${S.last.us} 대 ${S.last.them}.`, `You played today. ${S.last.us}-${S.last.them}.`) : "")); return frame(parts); }
        if (!openNow() || !nearCourt()) { parts.push(el("p", null, L(`매일 16~21시, 캠퍼스 농구장(${courts().length}곳)에 가면 처음 보는 팀과 7점 내기 3대3을 할 수 있어요. 수비 모양과 상대 몸짓을 읽는 게 전부예요.`, `Daily 16:00-21:00, head to a campus court (${courts().length} of them) for a pickup 3-on-3 to 7. It's all about reading the defense and their body language.`))); return frame(parts); }
        parts.push(el("p", null, L("코트 끝에서 세 명이 손짓한다. \"한 판 하실래요? 7점 내기.\"", "Three players wave from the end of the court. \"Run one? First to 7.\"")));
        const fs = friends();
        if (fs.length) { parts.push(el("p", null, L("같이 뛸 친구(둘까지):", "Teammates (up to two):"))); const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((pickM.includes(id) ? "✅ " : "") + nm(id), () => { pickM = pickM.includes(id) ? pickM.filter(x => x !== id) : pickM.concat(id).slice(-2); open(); }); b.dataset.mate = id; row.append(b); } parts.push(row); }
        opt(parts, L("🏀 시작", "🏀 Tip off"), "start", 1, () => { start(pickM); pickM = []; open(); });
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`우리 ${c.us} : ${c.them} ${P(RIVALS[c.rival])}`, `Us ${c.us} : ${c.them} ${P(RIVALS[c.rival])}`)));
      const lg = logLine(c.log); if (lg) parts.push(el("p", "sub", lg));
      const go = (fn, k) => { const r = fn(k); if (r?.done) endView(r); else open(); };
      if (c.ours) { parts.push(el("p", "say", L("우리 공. ", "Our ball. ") + P(READS[c.read][0]))); for (const k of Object.keys(ACTS)) opt(parts, P(ACTS[k]), "act", k, () => go(play, k)); }
      else { parts.push(el("p", "say", L("상대 공. ", "Their ball. ") + P(TELLS[c.tell][0]))); for (const k of Object.keys(DEF)) opt(parts, P(DEF[k]), "def", k, () => go(defend, k)); }
      frame(parts);
    }
    let pop = false;
    K.onFrame(() => {
      if (ANY || S.day === d() || S.cur || !openNow() || document.querySelector("dialog[open]")) return;
      const c = nearCourt(); if (c && !pop) { pop = true; K.toast?.(L("🏀 농구장에서 공 튀기는 소리. 한 판 할 사람을 찾는다. 목표판에서 열 수 있어요.", "🏀 The bounce of a ball on the court. They need one more. Open it from your goals.")); } else if (!c) pop = false;
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏀", color: "#e8833a", t: L(`농구 ${S.cur.us}:${S.cur.them}`, `Hoops ${S.cur.us}:${S.cur.them}`), m: L("경기 창 열기", "Open the game"), go: open, urgent: true };
      if (S.day === d() || !openNow() || !nearCourt()) return null;
      return { ic: "🏀", color: "#e8833a", t: L("3대3 농구 한 판", "3-on-3 pickup game"), m: L("여기 농구장, 7점 내기", "Right here, first to 7"), go: open, later: true };
    });
    K.hoops = { open, start, play, defend, courts, READS, TELLS, get state() { return S; } };
  });
})();
