/* campus-campustour.js: 🚩 견학 온 고등학생 동아리 캠퍼스 안내 알바. 수요일 10~12시 본관(E14) 150m에서, 한 주 한 번.
   - 인솔 선생님 쪽지에 그 주 학생들이 좋아하는 것 둘이 적혀 있다(우주, 비행, 로봇, 생명, 디자인, 책, 코딩). 점심은 학생식당에서 먹고 싶어 한다.
   - 들를 곳 아홉(인공위성연구센터, 풍동실험실, 기계공학동, 생명과학과, 산업디자인학과동, 학술문화관, IT융합 빌딩, 오리연못, 학생식당) 가운데 넷까지 순서대로 고른다.
   - 실제 캠퍼스 건물 사이 거리로 걷는 시간(분당 60m)과 들른 곳마다 14분. 학생식당이 마지막이면 거기서 끝, 아니면 본관으로 돌아온다.
     60분을 넘기면 점심 시간을 놓친다. 1.2km 넘게 걸으면 지친다(오리연못에서 쉬면 500m만큼 덜 지침).
   - 점수: 좋아하는 곳 하나에 2점, 학생식당으로 끝 1점, 80분 안 1점, 안 지침 1점(만점 7). 알바비 2만 원 + 점수마다 3천 원.
   - plan(order, likes) 순수 함수.
   이벤트 campusTour {score, hits, lunch, min, first}
   API: KRPG.campusTour = {open(), go(order), plan(order, likes), likes(), STOPS, state}  저장 "kaist.campustour.v1"  끄기 ?campustour=0, 시험 ?campustourany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]campustour=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.campustour.v1", ANY = /[?&]campustourany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const LIKES = {
    space: ["별이랑 위성 이야기만 나오면 눈이 반짝여요.", "Their eyes light up at any mention of stars or satellites."],
    flight: ["종이비행기 대회 나가는 애들이 많아요.", "A lot of them enter paper-plane contests."],
    robots: ["로봇 동아리 아이들이 반이에요.", "Half of them are in the robotics club."],
    bio: ["생물 실험 시간을 제일 좋아해요.", "Biology lab is their favorite class."],
    design: ["뭘 만들고 꾸미는 걸 좋아하는 아이들이에요.", "They love making and designing things."],
    books: ["쉬는 시간에도 책을 끼고 다녀요.", "They carry books even during breaks."],
    coding: ["밤새 게임 만들다 온 애도 있어요.", "One of them stayed up all night making a game."]
  };
  // 들를 곳: [코드 또는 좌표, 이모지, 이름, 주제]
  const STOPS = {
    E13: ["🛰️", ["인공위성연구센터", "Satellite Research Center"], "space"],
    W10: ["🌬️", ["풍동실험실", "Wind Tunnel Lab"], "flight"],
    N7: ["🤖", ["기계공학동", "Mechanical Engineering"], "robots"],
    "E6-3": ["🧬", ["생명과학과", "Biological Sciences"], "bio"],
    N25: ["✏️", ["산업디자인학과동", "Industrial Design"], "design"],
    E9: ["📚", ["학술문화관", "Library"], "books"],
    N1: ["💻", ["IT융합 빌딩", "IT Convergence Building"], "coding"],
    pond: ["🦆", ["오리연못", "Duck Pond"], "rest", [140, 218]],
    N11: ["🍚", ["학생식당", "Student Cafeteria"], "lunch"]
  };
  let S = { week: -1, n: 0, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10, wd = () => K.clock?.calendar?.weekday ?? 3, wk = () => Math.floor(d() / 7);
    const pos = code => { const s = STOPS[code]; if (s?.[3]) return s[3]; const B = (K.buildings || []).find(B => B.b?.d === code); return B ? B.c : null; };
    const near = () => { if (ANY) return true; const p = K.player?.pos, c = pos("E14"); return !!p && !!c && Math.hypot(c[0] - p.x, c[1] - p.z) < 150; };
    const isTime = () => ANY || (wd() === 3 && h() >= 10 && h() < 12);
    function likes() { const ks = Object.keys(LIKES), a = mix("ct" + wk()) % ks.length, b = (a + 1 + mix("cu" + wk()) % (ks.length - 1)) % ks.length; return [ks[a], ks[b]]; }
    // 순수: 거리, 분, 점수
    function plan(order, lk) {
      order = (order || []).filter(c => STOPS[c]).slice(0, 4);
      let m = 0, prev = pos("E14"), rest = 0;
      for (const c of order) { const q = pos(c); if (prev && q) m += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; if (STOPS[c][2] === "rest") rest = 500; }
      const lunch = order[order.length - 1] === "N11";
      if (!lunch && prev) { const q = pos("E14"); m += Math.hypot(q[0] - prev[0], q[1] - prev[1]); }
      const stops = order.filter(c => c !== "N11" || !lunch).length, min = Math.round(m / 60 + stops * 14);
      const hits = new Set(order.map(c => STOPS[c][2]).filter(t => lk.includes(t))).size, tired = m - rest > 1200;
      const score = hits * 2 + (lunch ? 1 : 0) + (min <= 60 ? 1 : 0) + (tired ? 0 : 1);
      return { m: Math.round(m), min, hits, lunch, tired, score };
    }
    function go(order) {
      if (S.week === wk() || !near() || !isTime()) return null;
      const lk = likes(), r = plan(order, lk);
      S.week = wk(); S.n++; S.best = Math.max(S.best, r.score); S.last = { day: d(), order: order.slice(0, 4), likes: lk, ...r }; save();
      K.wallet?.earn?.(20000 + r.score * 3000, L("캠퍼스 안내 알바", "Campus tour job"));
      K.clock?.advance?.(r.min);
      K.rpg?.addXP?.(30 + r.score * 15, L("캠퍼스 안내", "Campus tour"));
      K.emit("campusTour", { score: r.score, hits: r.hits, lunch: r.lunch, min: r.min, first: S.n === 1 });
      return r;
    }

    let dialog = null, note = null, pick = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "campustour"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚩 고등학생 캠퍼스 안내", "🚩 High school campus tour")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      parts.push(el("p", "sub", L(`안내 ${S.n}번, 최고 ${S.best}/7점`, `${S.n} tours, best ${S.best}/7`)));
      if (!near()) { parts.push(el("p", null, L("수요일 10~12시에 본관(E14) 앞에서 견학 온 고등학생 동아리를 맞아 캠퍼스를 안내해요. 한 주 한 번.", "On Wednesdays 10:00-12:00, meet a visiting high school club at the Main Building (E14) and show them around. Once a week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("견학은 수요일 10~12시.", "Tours are Wednesdays 10:00-12:00."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 견학은 끝났어요. 단체 사진에 네 엄지가 찍혔다.", "This week's tour is done. Your thumb made it into the group photo."))); return frame(parts); }
      const lk = likes();
      parts.push(el("p", "letter", L("인솔 선생님 쪽지: ", "Teacher's note: ") + lk.map(k => P(LIKES[k])).join(" ") + L(" 점심은 학생식당에서 먹고 싶대요. 오래 걷는 건 질색이고요.", " They want lunch at the student cafeteria. And they hate long walks.")));
      parts.push(el("p", null, L(`들를 곳 (${pick.length}/4): `, `Stops (${pick.length}/4): `) + (pick.map(c => STOPS[c][0] + " " + P(STOPS[c][1])).join(" → ") || "-")));
      for (const [c, s] of Object.entries(STOPS)) {
        const b = btn((pick.includes(c) ? "✅ " : "") + `${s[0]} ${P(s[1])}`, () => { const i = pick.indexOf(c); if (i >= 0) pick.splice(i, 1); else if (pick.length < 4) pick.push(c); open(); });
        b.dataset.stop = c; b.style.cssText += ";display:block;margin:3px 0"; parts.push(b);
      }
      if (pick.length) { const r = plan(pick, lk); parts.push(el("p", "sub", L(`걷는 길 ${r.m}m, 어림 ${r.min}분`, `${r.m} m of walking, about ${r.min} min`) + (r.min > 60 ? L(", 점심시간을 넘겨요", ", runs past lunch") : "") + (r.tired ? L(", 다들 지칠 거예요", ", they'll be worn out") : ""))); }
      const go_ = btn(L("🚩 출발", "🚩 Start the tour"), () => {
        const r = go(pick); if (!r) return;
        note = (r.hits === 2 ? L("두 곳 모두에서 질문이 쏟아졌다.", "Questions poured in at both favorites.") : r.hits ? L("한 곳에서 아이들 눈이 반짝였다.", "Their eyes lit up at one stop.") : L("아이들이 휴대폰만 들여다본다.", "They mostly stared at their phones.")) + " " + (r.lunch ? L("학생식당에서 다 같이 점심.", "Lunch together at the cafeteria.") : L("\"점심은요?\" 소리가 들린다.", "\"What about lunch?\"")) + (r.tired ? L(" 다리가 아프다는 원성이 자자하다.", " Lots of grumbling about sore legs.") : "") + " " + L(`${r.score}/7점, 알바비 ${K.wallet?.won?.(20000 + r.score * 3000) || ""}.`, `${r.score}/7, paid ${K.wallet?.won?.(20000 + r.score * 3000) || ""}.`);
        pick = []; open();
      });
      go_.dataset.go = "1"; parts.push(go_);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !isTime() || S.week === wk()) return null;
      return { ic: "👋", color: "#e8a87c", t: L("고등학생 캠퍼스 안내 알바", "High school campus tour job"), m: L("본관 앞 수 10~12시", "Main Bldg, Wed 10-12"), go: open, urgent: !near() };
    });
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E14" || !isTime() || S.week === wk()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#campustour-card")?.remove();
      const box = el("div", "fact"); box.id = "campustour-card";
      const b = el("button", null, L("🚩 견학 온 고등학생 안내하기", "🚩 Guide the visiting high schoolers")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.campusTour = { open, go, plan, likes, STOPS, get state() { return S; } };
  });
})();