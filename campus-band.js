/* campus-band.js: 🎸 캠퍼스 밴드. 친구 셋과 밴드를 만들어 학생회관(N12)에서 합주하고, 금요일 밤 공연을 한다.
   - 결성: 레벨 3부터, 우정 1단계 이상 친구 셋(보컬, 기타, 드럼을 맡고 나는 베이스). 밴드 이름은 셋 중 고르기.
   - 합주: N12 건물 카드에서 하루 한 번, 리듬 놀이 20초(D F J K 또는 화면 단추). 점수/10만큼 '합'이 오른다(최대 100).
   - 공연: 합주 세 번 뒤, 금요일 게임 19~22시 N12 둘레 50m에서 목표판 줄로. 리듬 놀이 30초, (합 + 점수)/2로 관객 반응 네 단계.
     XP 100~400, 멤버 우정 +3(대박이면 +5), 추억 앨범. 공연은 주마다 한 번.
   이벤트 bandForm {ids}, bandPractice {score}, bandGig {score, tier}
   API: KRPG.band = {open(), form(ids, name), practice(score), gig(score), rhythm(sec, done), state}  저장 "kaist.band.v1"  끄기 ?band=0  시험 ?bandany=1(요일, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]band=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.band.v1", any = /[?&]bandany=1\b/.test(location.search);
  let S = { ids: null, name: null, sync: 0, practices: 0, pday: -1, gigs: 0, gweek: -1, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, week = () => Math.floor(day() / 7);
  const NAMES = [["오리 발자국", "Duck Footprints"], ["밤샘 코드", "All-Nighter Chord"], ["거위 경보", "Goose Alert"]];
  const ROLES = [["🎤 보컬", "🎤 Vocals"], ["🎸 기타", "🎸 Guitar"], ["🥁 드럼", "🥁 Drums"]];
  const TIERS = [[0, "😶", ["관객이 휴대폰을 본다", "The crowd checks their phones"], 100], [45, "🙂", ["박수가 꽤 크다", "Solid applause"], 180], [65, "🤩", ["앙코르가 터졌다!", "They're chanting for an encore!"], 280], [82, "🔥", ["학생회관이 들썩인다! 전설의 무대", "The student center shakes! A legendary show"], 400]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const hall = () => { const B = (K.buildings || []).find(b => b?.b?.d === "N12"); return B?.c ? { x: B.c[0], z: B.c[1] } : null; };
    const near = () => { const h = hall(), p = K.player?.pos; return !!(h && p && Math.hypot(h.x - p.x, h.z - p.z) < 50); };
    const gigTime = () => any || ((K.clock?.calendar?.weekday ?? 5) === 5 && (K.clock?.hour ?? 20) >= 19 && (K.clock?.hour ?? 20) < 22);
    const canGig = () => S.ids && S.practices >= 3 && S.gweek !== week() && gigTime();
    function form(ids, name) {
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 3);
      if (S.ids || ids.length !== 3 || (K.rpg?.level?.() ?? 1) < 3) return false;
      S.ids = ids; S.name = NAMES[name] ? name : 0; save(); K.rpg?.addXP?.(50, L("밴드 결성", "Band formed")); K.emit("bandForm", { ids }); return true;
    }
    function practice(score) {
      if (!S.ids || S.pday === day()) return null;
      score = Math.max(0, Math.min(100, Math.round(score))); S.pday = day(); S.practices++; S.sync = Math.min(100, S.sync + Math.round(score / 10) + 2); save();
      K.rpg?.addXP?.(30 + Math.round(score / 5), L("밴드 합주", "Band practice")); K.skills?.gain?.("art", 4);
      for (const id of S.ids) K.bonds?.add?.(id, 1, "bandPractice");
      K.emit("bandPractice", { score }); return { score, sync: S.sync };
    }
    function gig(score) {
      if (!canGig()) return null;
      score = Math.max(0, Math.min(100, Math.round(score)));
      const total = Math.round((S.sync + score) / 2); let t = 0; TIERS.forEach((x, i) => { if (total >= x[0]) t = i; });
      S.gweek = week(); S.gigs++; S.best = Math.max(S.best, total); save();
      K.rpg?.addXP?.(TIERS[t][3], L("밴드 공연", "Band gig")); K.skills?.gain?.("art", 8); K.skills?.gain?.("cha", 4);
      for (const id of S.ids) K.bonds?.add?.(id, t >= 3 ? 5 : 3, "bandGig");
      K.scrapbook?.add?.("🎸", `밴드 '${NAMES[S.name][0]}' 공연: ${TIERS[t][2][0]} (${total}점)`, `Band '${NAMES[S.name][1]}' gig: ${TIERS[t][2][1]} (${total})`);
      K.emit("bandGig", { score: total, tier: t }); return { total, t };
    }

    // 리듬 놀이: 네 줄, 떨어지는 음표, 판정선에서 D F J K(또는 단추)
    function rhythm(sec, done) {
      const W = 320, H = 300, lanes = 4, keys = ["d", "f", "j", "k"], speed = 180, hitY = H - 40;
      const wrap = el("div"); wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:6px";
      const cv = el("canvas"); cv.width = W; cv.height = H; cv.style.cssText = "background:#0c1220;border-radius:10px;max-width:100%;touch-action:none";
      const info = el("div", "sub"), pads = el("div"); pads.style.cssText = "display:flex;gap:6px";
      wrap.append(cv, info, pads);
      const notes = []; let t = 0, hit = 0, miss = 0, combo = 0, last = performance.now(), raf = 0, over = false, flash = [0, 0, 0, 0];
      for (let s = 1.2; s < sec; s += 60 / 110 * (Math.random() < .25 ? .5 : 1)) notes.push({ at: s, lane: Math.floor(Math.random() * lanes), done: false });
      const press = ln => { flash[ln] = .15; let best = null; for (const n of notes) if (!n.done && n.lane === ln && Math.abs(n.at - t) < .22) { if (!best || Math.abs(n.at - t) < Math.abs(best.at - t)) best = n; } if (best) { best.done = true; best.ok = true; hit++; combo++; } else combo = 0; };
      keys.forEach((k, i) => { const b = btn(k.toUpperCase(), () => press(i)); b.style.cssText = "width:64px;height:44px;color:#eef2ff;font-weight:700"; b.dataset.lane = i; pads.append(b); });
      const onKey = e => { const i = keys.indexOf(e.key.toLowerCase()); if (i >= 0) { e.preventDefault(); e.stopPropagation(); press(i); } };
      window.addEventListener("keydown", onKey, true);
      const g = cv.getContext("2d");
      function frameR(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
        for (const n of notes) if (!n.done && t - n.at > .22) { n.done = true; miss++; combo = 0; }
        g.clearRect(0, 0, W, H); const lw = W / lanes;
        for (let i = 0; i < lanes; i++) { g.fillStyle = flash[i] > 0 ? "#2a3a5a" : i % 2 ? "#111a2c" : "#0f1726"; g.fillRect(i * lw, 0, lw, H); flash[i] = Math.max(0, flash[i] - dt); }
        g.fillStyle = "#f2cc8f"; g.fillRect(0, hitY - 2, W, 4);
        for (const n of notes) { if (n.done && !n.ok) continue; if (n.ok) continue; const y = hitY - (n.at - t) * speed; if (y < -20 || y > H + 20) continue; g.fillStyle = ["#ff8a5b", "#7fd1ff", "#9be38b", "#d79bff"][n.lane]; g.fillRect(n.lane * lw + 8, y - 8, lw - 16, 16); }
        info.textContent = L(`맞춤 ${hit}, 놓침 ${miss}, 연속 ${combo}, 남은 ${Math.max(0, Math.ceil(sec - t))}초`, `Hits ${hit}, misses ${miss}, combo ${combo}, ${Math.max(0, Math.ceil(sec - t))}s left`);
        if (t >= sec + .4) return end();
        raf = requestAnimationFrame(frameR);
      }
      function end() { if (over) return; over = true; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey, true); const score = notes.length ? Math.round(hit / notes.length * 100) : 0; done(score); }
      raf = requestAnimationFrame(frameR);
      wrap.stop = end; wrap.press = press; wrap.notes = notes; wrap.time = () => t;
      return wrap;
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#band .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#band .say{background:#22142a;border:1px solid #a05fb5;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#band .opts{display:flex;flex-direction:column;gap:6px}#band .opts button{text-align:left}#band button{color:#eef2ff!important}#band .big{font-size:44px;text-align:center}#band .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "band"; dialog.addEventListener("click", e => { if (e.target === dialog && !dialog.dataset.lock) dialog.close(); }); dialog.addEventListener("cancel", e => { if (dialog.dataset.lock) e.preventDefault(); }); document.body.append(dialog); }
      dialog.dataset.lock = lock ? "1" : "";
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const members = () => S.ids.map((id, i) => `${P(ROLES[i])} ${emo(id)} ${nm(id)}`).join(", ");
    function play(kind) {
      const sec = kind === "gig" ? 30 : 20;
      const game = rhythm(sec, score => {
        if (kind === "gig") { const r = gig(score); if (!r) return frame([el("p", null, L("공연을 할 수 없어요.", "Can't play right now."))]); const T = TIERS[r.t]; frame([el("div", "big", T[1]), el("h2", null, P(T[2])), el("p", null, L(`리듬 ${score}점, 합 ${S.sync}, 무대 점수 ${r.total}`, `Rhythm ${score}, sync ${S.sync}, show score ${r.total}`)), el("div", "say", `${emo(S.ids[0])} ${nm(S.ids[0])}: ` + (r.t >= 2 ? L('"우리 진짜 밴드 같았어!"', '"We sounded like a real band!"') : L('"다음 주엔 더 맞춰 보자. 그래도 재밌었다."', '"Let\'s tighten up next week. Still fun."'))), el("p", "sub", L(`XP +${T[3]}, 멤버 우정 +${r.t >= 3 ? 5 : 3}`, `+${T[3]} XP, +${r.t >= 3 ? 5 : 3} friendship each`))]); }
        else { const r = practice(score); frame([el("h2", null, L("🎸 합주 끝", "🎸 Practice done")), el("p", null, r ? L(`리듬 ${score}점. 합이 ${S.sync}까지 올랐어요.`, `Rhythm ${score}. Sync is now ${S.sync}.`) : L("오늘은 이미 합주했어요.", "Already practiced today.")), el("p", "sub", L(`합주 ${S.practices}번${S.practices >= 3 ? ", 금요일 밤 공연 가능" : ", 세 번 하면 공연"}`, `${S.practices} practices${S.practices >= 3 ? ", Friday gigs unlocked" : ", gigs after three"}`))]); }
      });
      game.id = "band-rhythm";
      frame([el("h2", null, kind === "gig" ? L("🎤 공연 시작!", "🎤 Showtime!") : L("🎸 합주", "🎸 Practice")), el("p", "sub", L("판정선에 음표가 닿을 때 D F J K(또는 아래 단추)", "Hit D F J K (or the pads) as notes reach the line")), game], true);
      K.band._game = game;
    }
    function open() {
      const parts = [el("h2", null, L("🎸 캠퍼스 밴드", "🎸 Campus Band"))];
      if (!S.ids) {
        if ((K.rpg?.level?.() ?? 1) < 3) { parts.push(el("p", null, L("레벨 3부터 밴드를 만들 수 있어요.", "You can start a band from level 3."))); return frame(parts); }
        const fs = friends(); if (fs.length < 3) { parts.push(el("p", null, L("우정 1단계 이상 친구 셋이 필요해요.", "You need three friends at friendship level 1."))); return frame(parts); }
        parts.push(el("p", null, L("멤버 셋(보컬, 기타, 드럼 순서)과 밴드 이름을 골라요. 나는 베이스.", "Pick three members (vocals, guitar, drums in order) and a name. You're on bass.")));
        const ids = [], box = el("div", "opts");
        for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = ids.indexOf(id); if (k >= 0) ids.splice(k, 1); else if (ids.length < 3) ids.push(id); box.querySelectorAll(".pick").forEach(x => { const j = ids.indexOf(x.dataset.mate); x.classList.toggle("on", j >= 0); x.textContent = `${j >= 0 ? P(ROLES[j]) + " " : ""}${emo(x.dataset.mate)} ${nm(x.dataset.mate)}`; }); }); b.className = "pick"; b.dataset.mate = id; box.append(b); }
        let name = 0; const nb = el("div", "opts");
        NAMES.forEach((n, i) => { const b = btn(P(n), () => { name = i; nb.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", +x.dataset.name === i)); }); b.className = "pick" + (i === 0 ? " on" : ""); b.dataset.name = i; nb.append(b); });
        const r = el("div", "row"), go = btn(L("밴드 결성!", "Form the band!"), () => { if (form(ids, name)) open(); else K.toast?.(L("멤버 셋을 골라요.", "Pick three members.")); }); go.id = "band-go"; r.append(go);
        parts.push(box, el("p", "sub", L("밴드 이름", "Band name")), nb, r); return frame(parts);
      }
      parts.push(el("p", null, `'${P(NAMES[S.name])}': ${members()}`), el("p", "sub", L(`합 ${S.sync}/100, 합주 ${S.practices}번, 공연 ${S.gigs}번, 최고 무대 ${S.best}점`, `Sync ${S.sync}/100, ${S.practices} practices, ${S.gigs} gigs, best show ${S.best}`)));
      const r = el("div", "row");
      if (canGig() && near()) { const b = btn(L("🎤 공연하기", "🎤 Play the gig"), () => play("gig")); b.id = "band-gig"; r.append(b); }
      if (S.pday !== day() && near()) { const b = btn(L("🎸 합주하기", "🎸 Practice"), () => play("practice")); b.id = "band-practice"; r.append(b); }
      if (!near()) parts.push(el("p", null, L("학생회관(N12)에서 합주하고 공연해요.", "Practice and play at the student center (N12).")));
      else if (S.pday === day() && !canGig()) parts.push(el("p", null, L("오늘 합주는 했어요. 공연은 금요일 밤 7~10시.", "Practiced today. Gigs are Friday 7 to 10 p.m.")));
      parts.push(r); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N12" || (!S.ids && (K.rpg?.level?.() ?? 1) < 3)) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#band-card")?.remove();
      const box = el("div", "fact"); box.id = "band-card";
      const b = btn(S.ids ? L(`🎸 밴드 '${P(NAMES[S.name])}'`, `🎸 Band '${P(NAMES[S.name])}'`) : L("🎸 밴드 만들기", "🎸 Start a band"), () => { K.closeCard?.(); open(); }); b.id = "band-open"; box.append(b); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => canGig() ? { ic: "🎤", color: "#a05fb5", t: L("밴드 공연", "Band gig"), m: L("금요일 밤, 학생회관(N12)", "Friday night, student center (N12)"), go: () => { if (near()) open(); else { const h = hall(); if (h) K.gwanakUI?.guideToStop?.({ x: h.x, z: h.z, name: "학생회관 (N12)", en: "Student Center (N12)" }); } } } : null);
    K.band = { open, form, practice, gig, rhythm, get state() { return S; } };
  });
})();
