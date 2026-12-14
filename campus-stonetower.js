/* campus-stonetower.js: 🪨 상소동 산림욕장 돌탑 쌓기. 대전역 쪽(station-market) 하차 지점 300m에서 9~17시, 하루 한 번(친구와 가도 좋다).
   - 돌 여덟 개(날마다 다름): 납작돌(받침 넓음), 둥근돌(위에 올린 게 가운데에 거의 맞아야 함), 모난돌(받침이 조금 좁음). 폭과 높이가 다르다.
   - 돌을 하나 고르고 맨 위 돌 가운데에서 얼마나 비켜 놓을지(슬라이더) 정해 올린다. 바람 부는 날엔 놓을 때마다 바람이 조금 민다(미리 보여 줌).
   - 어느 층이든 그 위 돌들의 무게중심이 그 돌의 받침 폭을 벗어나면 와르르. 그 위는 무너지고 끝.
   - 일곱 개까지. 언제든 "소원 빌고 마무리". 높이(돌 높이 합)로 결과. 친구와 함께면 우정 +2(why "stonetower").
   이벤트 stoneTower {n, h, fell, mate}
   API: KRPG.stoneTower = {open(), start(mate), place(i, off), stop(), stable(stack), stones(seed), cur(), state}  저장 "kaist.stonetower.v1"  끄기 ?stonetower=0, 시험 ?stoneany=1 ?stonewind=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stonetower=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.stonetower.v1", ANY = /[?&]stoneany=1\b/.test(location.search), NOWIND = /[?&]stonewind=0\b/.test(location.search), PLACE = "station-market", MAX = 7;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const KIND = { flat: [["납작돌", "Flat stone"], "▬", 1], round: [["둥근돌", "Round stone"], "●", .3], wedge: [["모난돌", "Angular stone"], "◆", .65] };
  // 받침: 이 돌 위에 올라간 것들의 무게중심이 |com - x| <= w/2 * 계수 안이어야 함
  function stones(seed) {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const r = mix(seed + ":" + i), kind = ["flat", "flat", "flat", "round", "wedge", "wedge"][r % 6];
      out.push({ kind, w: kind === "round" ? 2 + (r >>> 4) % 2 : 3 + (r >>> 4) % 4, h: kind === "flat" ? 1 : 2 });
    }
    return out;
  }
  // stack: [{w,h,kind,x}] 아래에서 위로. 무너지는 가장 낮은 층 번호, 없으면 -1
  function stable(stack) {
    for (let i = 0; i < stack.length - 1; i++) {
      let m = 0, mx = 0;
      for (let j = i + 1; j < stack.length; j++) { const a = stack[j].w * stack[j].h; m += a; mx += a * stack[j].x; }
      const com = mx / m, s = stack[i];
      if (Math.abs(com - s.x) > s.w / 2 * KIND[s.kind][2] + 1e-9) return i;
    }
    return -1;
  }
  let S = { day: -1, n: 0, best: 0, last: null, run: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || (h() >= 9 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const windy = () => !NOWIND && (/wind|rain|snow/.test(K.weather?.kind || "") || mix("sw" + d()) % 3 === 0);
    const gust = k => { const r = S.run; if (!r?.windy) return 0; return ((mix("g" + r.seed + k) % 7) - 3) / 10; };
    function start(mate) {
      if (S.run || S.day === d() || !near() || !isTime()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const seed = "st" + d();
      S.day = d(); S.run = { seed, pool: stones(seed), used: [], stack: [], mate: mate || null, windy: windy() }; save();
      return S.run;
    }
    const cur = () => S.run;
    const height = st => st.reduce((a, s) => a + s.h, 0);
    function place(i, off) {
      const r = S.run; if (!r || r.used.includes(i) || !r.pool[i] || r.stack.length >= MAX) return null;
      off = Math.max(-3, Math.min(3, Number(off) || 0));
      const top = r.stack[r.stack.length - 1], g = gust(r.stack.length);
      const x = (top ? top.x : 0) + (top ? off : 0) + (top ? g : 0);
      r.stack.push({ ...r.pool[i], x: Math.round(x * 100) / 100 }); r.used.push(i);
      const f = stable(r.stack);
      if (f >= 0) { r.stack = r.stack.slice(0, f + 1); r.fell = true; save(); return end(true); }
      save();
      if (r.stack.length >= MAX || r.used.length >= r.pool.length) return end(false);
      return { ok: true, gust: g };
    }
    function stop() { if (!S.run || !S.run.stack.length) return null; return end(false); }
    function end(fell) {
      const r = S.run; S.run = null; S.n++;
      const n = r.stack.length, hh = height(r.stack);
      if (!fell) S.best = Math.max(S.best, hh);
      S.last = { day: d(), n, h: hh, fell, mate: r.mate, stack: r.stack }; save();
      if (r.mate) K.bonds?.add?.(r.mate, 2, "stonetower");
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(fell ? 8 : 10 + hh * 2, L("돌탑", "Stone tower"));
      K.life?.add?.("fun", 8);
      K.emit("stoneTower", { n, h: hh, fell, mate: r.mate });
      return { done: true, n, h: hh, fell, mate: r.mate };
    }

    let dialog = null, note = null, mate = null, sel = null, off = 0;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stonetower"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪨 상소동 산림욕장 돌탑", "🪨 Sangso forest stone towers")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function draw(stack, ghost) {
      const cv = el("canvas"); cv.width = 300; cv.height = 220; cv.style.cssText = "width:100%;max-width:300px;background:#20301f;border-radius:8px;display:block;margin:6px auto";
      const g = cv.getContext("2d"), U = 14, cx = 150;
      g.fillStyle = "#4a3b2a"; g.fillRect(0, 205, 300, 15);
      let y = 205;
      const shape = (s, yy, col) => { const w = s.w * U, hh = s.h * U, x = cx + s.x * U - w / 2; g.fillStyle = col; if (s.kind === "round") { g.beginPath(); g.ellipse(x + w / 2, yy - hh / 2, w / 2, hh / 2, 0, 0, 7); g.fill(); } else if (s.kind === "wedge") { g.beginPath(); g.moveTo(x + w * .15, yy); g.lineTo(x + w, yy); g.lineTo(x + w * .85, yy - hh); g.lineTo(x, yy - hh * .7); g.closePath(); g.fill(); } else g.fillRect(x, yy - hh, w, hh); };
      stack.forEach((s, k) => { shape(s, y, k % 2 ? "#9a9a8f" : "#b5b3a6"); y -= s.h * U; });
      if (ghost) { g.globalAlpha = .45; shape(ghost, y, "#e8e2c8"); g.globalAlpha = 1; }
      return cv;
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r) {
        parts.push(el("p", "sub", L(`${r.stack.length}/${MAX}층, 높이 ${height(r.stack)}`, `${r.stack.length}/${MAX} stones, height ${height(r.stack)}`) + (r.mate ? L(`, ${jo(nm(r.mate), "과", "와")} 함께`, `, with ${nm(r.mate)}`) : "") + (r.windy ? L(", 바람 솔솔", ", breezy") : "")));
        const top = r.stack[r.stack.length - 1];
        const ghost = sel != null ? { ...r.pool[sel], x: (top ? top.x + off : 0) } : null;
        let cv = draw(r.stack, ghost); parts.push(cv);
        if (r.windy && top) { const g = gust(r.stack.length); parts.push(el("p", null, g === 0 ? L("🍃 지금은 바람이 잔다.", "🍃 The wind is calm right now.") : g > 0 ? L(`🍃 바람이 오른쪽으로 ${Math.abs(g)} 민다.`, `🍃 The wind pushes ${Math.abs(g)} to the right.`) : L(`🍃 바람이 왼쪽으로 ${Math.abs(g)} 민다.`, `🍃 The wind pushes ${Math.abs(g)} to the left.`))); }
        const row = el("div");
        r.pool.forEach((s, i) => { if (r.used.includes(i)) return; const b = btn(`${sel === i ? "✅ " : ""}${KIND[s.kind][1]} ${P(KIND[s.kind][0])} ${L("폭", "w")}${s.w}`, () => { sel = i; open(); }); b.dataset.stone = i; b.style.cssText += ";display:inline-block;margin:2px"; row.append(b); });
        parts.push(row);
        if (top) {
          const txt = () => L(`가운데에서 ${off > 0 ? "오른쪽 " + off : off < 0 ? "왼쪽 " + (-off) : "딱 가운데"}`, `Offset ${off > 0 ? "right " + off : off < 0 ? "left " + (-off) : "dead center"}`);
          const lab = el("p", null, txt());
          const sl = el("input"); sl.type = "range"; sl.min = -30; sl.max = 30; sl.step = 1; sl.value = Math.round(off * 10); sl.id = "st-off"; sl.style.width = "100%";
          sl.oninput = () => { off = Number(sl.value) / 10; lab.textContent = txt(); const n = draw(r.stack, sel != null ? { ...r.pool[sel], x: top.x + off } : null); cv.replaceWith(n); cv = n; };
          parts.push(lab, sl);
        }
        if (sel != null) { const b = btn(L("🪨 올리기", "🪨 Place it"), () => { const x = place(sel, off); sel = null; off = 0; if (x?.done) note = x.fell ? L(`와르르! ${x.n}층만 남았다. 돌들이 굴러가는 소리가 길다.`, `Crash! Only ${x.n} left standing. The stones roll for a long time.`) : L(`돌 ${x.n}개, 높이 ${x.h}. 맨 위 돌에 손을 얹고 소원을 빌었다.`, `${x.n} stones, height ${x.h}. You rest a hand on the top and make a wish.`); open(); }); b.dataset.place = "1"; parts.push(b); }
        if (r.stack.length) { const b = btn(L("🙏 소원 빌고 마무리", "🙏 Make a wish and finish"), () => { const x = stop(); if (x) note = L(`돌 ${x.n}개, 높이 ${x.h}. 맨 위 돌에 손을 얹고 소원을 빌었다.`, `${x.n} stones, height ${x.h}. You rest a hand on the top and make a wish.`) + (x.mate ? L(` ${jo(nm(x.mate), "이", "가")} 무슨 소원 빌었냐고 묻는다. 비밀.`, ` ${nm(x.mate)} asks what you wished for. A secret.`) : ""); open(); }); b.dataset.stop = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`가장 높은 탑 ${S.best}, 쌓은 날 ${S.n}`, `Tallest tower ${S.best}, ${S.n} visits`)));
      if (S.last?.stack) parts.push(draw(S.last.stack));
      if (!near()) { parts.push(el("p", null, L("대전역에서 버스를 한 번 더 갈아타면 상소동 산림욕장이에요. 사람들이 쌓은 돌탑이 숲에 가득해요. 9~17시.", "One more bus from Daejeon Station gets you to the Sangso forest, full of stone towers people have stacked. 9:00-17:00."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("산림욕장은 9~17시에 와요.", "Come to the forest between 9:00 and 17:00."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 탑을 쌓았어요. 내일 또.", "You stacked a tower today. Again tomorrow."))); return frame(parts); }
      const fs = friends();
      if (fs.length) { const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(el("p", null, L("같이 쌓을 친구:", "Stacking with:")), row); }
      const go = btn(L("🪨 돌 고르러 가기", "🪨 Go pick stones"), () => { start(mate); mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "🪨", color: "#a7b59a", t: L("돌탑 쌓는 중", "Stacking stones"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (ANY || !near() || !isTime() || S.day === d()) return null;
      return { ic: "🪨", color: "#a7b59a", t: L("상소동 돌탑", "Sangso stone towers"), m: L(`가장 높은 탑 ${S.best}`, `Tallest ${S.best}`), go: open, later: true };
    });
    K.stoneTower = { open, start, place, stop, stable, stones, cur, KIND, get state() { return S; } };
  });
})();
