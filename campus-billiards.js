/* campus-billiards.js: 🎱 노은 당구장 사구. 노은 동네(noeun) 정류장 300m 안, 18~24시, 하루 한 게임(한 시간 8000원, 친구와 반씩).
   - 작은 당구대 그림에서 각도(0~359도)와 힘(약, 중, 강)을 골라 흰 공을 친다. 빨간 공 둘을 다 맞히고 노란 공(상대 공)은 안 건드리면 1점.
     점수를 내면 계속 치고, 놓치면 이닝이 끝난다. 공은 멈춘 자리에 그대로 있다. 다섯 이닝.
   - 친구(우정 1단계 이상)와 치면 친구도 이닝마다 0~2점을 낸다(실력은 친구마다 다름). 이기든 지든 우정 +1(why "billiards"). 혼자면 연습: 최고 점수 기록.
   - 물리는 간단한 2차원 모형(마찰, 쿠션 반사, 같은 질량 탄성 충돌). 캔버스 하나라 그리기 호출과 상관없다.
   이벤트 billiards {me, them, mate, win, best, n}
   API: KRPG.billiards = {open(), start(mate), sim(angle, power), shoot(angle, power), state}  저장 "kaist.billiards.v1"  끄기 ?billiards=0, 시험 ?billiardsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]billiards=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.billiards.v1", ANY = /[?&]billiardsany=1\b/.test(location.search), PLACE = "noeun", FEE = 8000, INN = 5, MAXRUN = 6;
  const W = 2.54, H = 1.27, R = 0.031, FR = 0.6, POW = [1.4, 2.4, 3.6];
  let S = { day: -1, n: 0, best: 0, wins: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // balls: 0 흰(내 공), 1 노랑(상대 공), 2, 3 빨강
  function simulate(balls, angle, power, keep) {
    const b = balls.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0 })), a = angle * Math.PI / 180, v = POW[power] || POW[1];
    b[0].vx = Math.cos(a) * v; b[0].vy = Math.sin(a) * v;
    const hit = new Set(), frames = [], dt = 1 / 120;
    for (let t = 0; t < 2400; t++) {
      let moving = false;
      for (const p of b) {
        const s = Math.hypot(p.vx, p.vy); if (s < 0.01) { p.vx = p.vy = 0; continue; }
        moving = true;
        const k = Math.max(0, s - FR * dt) / s; p.vx *= k; p.vy *= k;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx) * 0.9; } if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx) * 0.9; }
        if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy) * 0.9; } if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy) * 0.9; }
      }
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, dd = Math.hypot(dx, dy);
        if (dd >= 2 * R || dd === 0) continue;
        const nx = dx / dd, ny = dy / dd, rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
        const push = (2 * R - dd) / 2; p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push;
        if (rel <= 0) continue;
        p.vx -= rel * nx; p.vy -= rel * ny; q.vx += rel * nx; q.vy += rel * ny;
        if (i === 0) hit.add(j);
      }
      if (keep && t % 4 === 0) frames.push(b.map(p => [p.x, p.y]));
      if (!moving) break;
    }
    const point = hit.has(2) && hit.has(3) && !hit.has(1);
    return { balls: b.map(p => ({ x: p.x, y: p.y })), hit: [...hit], point, foul: hit.has(1), frames };
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("노은", "Noeun");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || h() >= 18;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const layout = () => [{ x: 0.6, y: 0.5 }, { x: 0.6, y: 0.8 }, { x: 1.7, y: 0.45 + (mix(d() + ":bil") % 30) / 100 }, { x: 2.05, y: 0.4 + (mix(d() + ":bil2") % 40) / 100 }];
    function start(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const fee = mate ? FEE / 2 : FEE;
      if (K.wallet && !K.wallet.spend(fee, L("당구장", "Billiards hall"))) return null;
      S.day = d(); S.cur = { mate: mate || null, balls: layout(), me: 0, them: 0, inn: 1, run: 0, log: [] }; save();
      return S.cur;
    }
    const sim = (angle, power) => (S.cur ? simulate(S.cur.balls, angle, power, false) : null);
    function shoot(angle, power) {
      const c = S.cur; if (!c || !(angle >= 0 && angle < 360) || !POW[power]) return null;
      const r = simulate(c.balls, angle, power, true);
      c.balls = r.balls;
      let endInn = !r.point;
      if (r.point) { c.me++; c.run++; if (c.run >= MAXRUN) endInn = true; }
      let mateGot = 0;
      if (endInn) {
        if (c.mate) { mateGot = mix(`${d()}:${c.mate}:${c.inn}`) % (2 + (mix(c.mate + ":skill") % 2)); mateGot = Math.min(2, mateGot); c.them += mateGot; }
        c.inn++; c.run = 0;
      }
      save();
      const out = { point: r.point, foul: r.foul, hit: r.hit, frames: r.frames, endInn, mateGot };
      if (c.inn > INN) out.end = finish();
      return out;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++;
      const win = c.mate ? c.me > c.them : null;
      if (win) S.wins++;
      S.best = Math.max(S.best, c.me); save();
      if (c.mate) K.bonds?.add?.(c.mate, 1, "billiards");
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(20 + c.me * 8, L("노은 당구장", "Noeun billiards"));
      K.life?.add?.("fun", 18); if (c.mate) K.life?.add?.("social", 12);
      K.emit("billiards", { me: c.me, them: c.them, mate: c.mate, win, best: S.best, n: S.n });
      return { me: c.me, them: c.them, win, mate: c.mate };
    }

    let dialog = null, raf = 0;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "billiards"; document.body.append(dialog); dialog.addEventListener("close", () => cancelAnimationFrame(raf)); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🎱 노은 당구장", "🎱 Noeun billiards hall")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    const COL = ["#f5f5f0", "#f2c84b", "#d9483b", "#d9483b"];
    function draw(cv, balls, angle) {
      const g = cv.getContext("2d"), sx = cv.width / W;
      g.fillStyle = "#5a3a22"; g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = "#1f6b4a"; g.fillRect(6, 6, cv.width - 12, cv.height - 12);
      const X = x => 6 + x / W * (cv.width - 12), Y = y => 6 + y / H * (cv.height - 12);
      if (angle != null) { const a = angle * Math.PI / 180, p = balls[0]; g.strokeStyle = "rgba(255,255,255,.45)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(p.x ?? p[0]), Y(p.y ?? p[1])); g.lineTo(X((p.x ?? p[0]) + Math.cos(a) * 0.7), Y((p.y ?? p[1]) + Math.sin(a) * 0.7)); g.stroke(); g.setLineDash([]); }
      balls.forEach((p, i) => { g.fillStyle = COL[i]; g.beginPath(); g.arc(X(p.x ?? p[0]), Y(p.y ?? p[1]), Math.max(3, R * sx), 0, 7); g.fill(); });
    }
    let aim = 0, pow = 1;
    function render(msg) {
      cancelAnimationFrame(raf);
      const c = S.cur, parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "billiards-say"; parts.push(m); }
      if (c) {
        parts.push(el("p", "sub", L(`${Math.min(c.inn, INN)}/${INN}이닝, 나 ${c.me}점`, `Inning ${Math.min(c.inn, INN)}/${INN}, me ${c.me}`) + (c.mate ? L(`, ${nm(c.mate)} ${c.them}점`, `, ${nm(c.mate)} ${c.them}`) : "")));
        parts.push(el("p", "sub", L("흰 공으로 빨간 공 둘을 맞히세요. 노란 공은 피하기. 당구대를 누르면 그쪽을 겨냥해요.", "Hit both red balls with the white. Avoid the yellow. Tap the table to aim there.")));
        const cv = el("canvas"); cv.width = 320; cv.height = 166; cv.style.cssText = "display:block;margin:6px auto;max-width:100%;border-radius:6px"; parts.push(cv);
        const rng = el("input"); rng.type = "range"; rng.min = 0; rng.max = 359; rng.value = aim; rng.id = "billiards-aim"; rng.style.width = "100%";
        const lab = el("span", "sub", `${aim}°`);
        rng.oninput = () => { aim = +rng.value; lab.textContent = `${aim}°`; draw(cv, c.balls, aim); };
        parts.push(rng, lab);
        // 당구대를 누르면 그쪽으로 겨냥(휴대폰에서 편하게)
        cv.style.touchAction = "none";
        cv.addEventListener("pointerdown", ev => { const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * cv.width, y = (ev.clientY - r.top) / r.height * cv.height, b0 = c.balls[0]; const bx = 6 + b0.x / W * (cv.width - 12), by = 6 + b0.y / H * (cv.height - 12); aim = Math.round((Math.atan2(y - by, x - bx) * 180 / Math.PI + 360) % 360) % 360; rng.value = aim; lab.textContent = `${aim}°`; draw(cv, c.balls, aim); });
        const fine = el("div"); [-5, -1, 1, 5].forEach(k => fine.append(btn((k > 0 ? "+" : "") + k + "°", () => { aim = (aim + k + 360) % 360; rng.value = aim; rng.oninput(); })));
        parts.push(fine);
        const pw = el("div"); [L("약", "Soft"), L("중", "Medium"), L("강", "Hard")].forEach((t, i) => { const b = btn((i === pow ? "● " : "") + t, () => { pow = i; render(); }); b.dataset.pow = i; pw.append(b); }); parts.push(pw);
        const go = btn(L("🎱 치기", "🎱 Shoot"), () => {
          const r = shoot(aim, pow); if (!r) return;
          const say = r.point ? L("딱, 딱! 빨간 공 둘. 1점, 한 번 더.", "Click, click! Both reds. One point, shoot again.") : r.foul ? L("노란 공을 건드렸다. 이닝 끝.", "Touched the yellow. Inning over.") : r.hit.length ? L("하나만 맞았다. 아깝다.", "Only one. So close.") : L("허공만 갈랐다.", "Missed everything.");
          const extra = r.endInn && S.cur?.mate && r.mateGot ? L(` ${nm(S.cur.mate)} 이닝: ${r.mateGot}점.`, ` ${nm(S.cur.mate)}'s inning: ${r.mateGot}.`) : "";
          const fin = r.end ? " " + (r.end.mate ? (r.end.win ? L(`${r.end.me} 대 ${r.end.them}, 내가 이겼다! 짜장면은 ${nm(r.end.mate)}의 몫.`, `${r.end.me} to ${r.end.them}, I win! ${nm(r.end.mate)} buys the noodles.`) : L(`${r.end.me} 대 ${r.end.them}. 짜장면은 내가 산다.`, `${r.end.me} to ${r.end.them}. Noodles are on me.`)) : L(`연습 끝, ${r.end.me}점.`, `Practice over: ${r.end.me} points.`)) : "";
          let i = 0; const fr = r.frames;
          const tick = () => { draw(cv, fr[Math.min(i, fr.length - 1)]); i += 2; if (i < fr.length) raf = requestAnimationFrame(tick); else render(say + extra + fin); };
          if (fr.length && dialog?.open) { go.disabled = true; tick(); } else render(say + extra + fin);
        });
        go.id = "billiards-shoot"; parts.push(go);
        frame(parts); draw(cv, c.balls, aim);
        return;
      }
      if (!near()) parts.push(el("p", null, L(`${pname()} 상가 2층 당구장. 18~24시.`, `Second-floor billiards hall in ${pname()}. 18:00-24:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("저녁 6시에 문을 열어요.", "Opens at 18:00.")));
      else if (S.day === d()) parts.push(el("p", null, L("오늘은 한 게임 쳤어요. 손목이 얼얼하다.", "You've played today. Your wrist tingles.")));
      else {
        parts.push(el("p", null, L(`초록 천 위에 공 넷. 한 시간 ${FEE}원, 둘이면 반씩.`, `Four balls on green felt. ₩${FEE} an hour, split if two.`)));
        const g = btn(L("🎱 혼자 연습", "🎱 Practice alone"), () => { if (start(null)) render(); }); g.dataset.mate = ""; parts.push(g);
        friends().forEach(id => { const b = btn(L(`🎱 한 게임: ${nm(id)}`, `🎱 Play ${nm(id)}`), () => { if (start(id)) render(); }); b.dataset.mate = id; parts.push(b); });
      }
      parts.push(el("p", "sub", L(`${S.n}게임, 최고 ${S.best}점, ${S.wins}승`, `${S.n} games, best ${S.best}, ${S.wins} wins`)));
      frame(parts);
    }
    K.billiards = { open: () => render(), start, sim, shoot, get state() { return S; } };
  });
})();
