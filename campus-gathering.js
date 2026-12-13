/* 친구 모임: 친한 사이(우정 1단계) 이상인 특수 인물 2~4명을 저녁 모임에 부른다.
   휴대폰 🍻 앱에서 사람과 장소(학생식당, 학생회관, 태울관)를 고르면 오늘 18~22시에 그 건물 앞에 모인다.
   가서 E 대신 가까이(25m) 가면 모임이 열리고, 서로 아는 사이(bonds.json edges)면 그 둘의 이야기가, 모르는 사이면 처음 인사가 나온다.
   모두 우정 +6, 처음 만난 둘은 서로 아는 사이가 된다(기록만). XP 40 + 사람마다 20. 사흘에 한 번.
   이벤트 gathering {ids, place, pairs}
   API: KRPG.gathering = {open(), plan(ids, place), cur(), check(), state}  저장 localStorage "kaist.gathering.v1" {last, cur, total, met:{"a|b":1}} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gathering=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = v => Array.isArray(v) ? L(v[0], v[1]) : v;
  const KEY = "kaist.gathering.v1", GAP = 3;
  let S = { last: -99, cur: null, total: 0, met: {} };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const hour = () => K.clock?.hour ?? 12;
  const PLACES = [
    { id: "N11", ic: "🍚", n: ["학생식당 저녁", "Cafeteria dinner"] },
    { id: "W2", ic: "🍜", n: ["학생회관 야식", "Late snack at the Student Union"] },
    { id: "N13", ic: "🎲", n: ["태울관 보드게임", "Board games at Taeul Hall"] }
  ];
  const FIRST = [
    ["{a}: 처음 뵙겠습니다. 얘기 많이 들었어요.\n{b}: 저도요! 좋은 얘기만요?", "{a}: Nice to meet you. I've heard a lot.\n{b}: Same! Only good things, right?"],
    ["{a}: 어, 우리 같은 버스 자주 타지 않아요?\n{b}: 맞다! 맨 뒷자리!", "{a}: Wait, don't we ride the same bus?\n{b}: Yes! The back seat!"],
    ["{b}: {a} 님 얘기는 이 사람한테 백 번 들었어요.\n{a}: 백 번이면 거의 다 들으셨네요.", "{b}: I've heard about you a hundred times from this one.\n{a}: Then you've heard almost everything."],
    ["{a}: 저 사람 소개로 만난 사람 중에 이상한 사람 없었어요.\n{b}: 그럼 저도 통과네요.", "{a}: Everyone I've met through them has been great.\n{b}: Then I pass too."]
  ];
  const TOPIC = [
    ["다 같이 학식 새 메뉴 점수를 매겼다. 만장일치는 없었다.", "Everyone rated the new cafeteria dish. No unanimous vote."],
    ["누가 제일 늦게까지 깨어 있었는지로 한참 떠들었다. 다들 자기가 이겼다고 한다.", "A long debate over who stayed up latest. Everyone claims victory."],
    ["거위에게 쫓긴 이야기가 셋이나 나왔다. 거위 쪽 이야기도 들어 보고 싶다.", "Three goose-chase stories came out. We'd love the goose's side."],
    ["다음 학기 시간표를 맞춰 보다가 공강이 같은 날을 찾았다. 그날 또 모이기로.", "Comparing next term's schedules, we found a shared free afternoon. Same time then."],
    ["조용하던 사람이 마지막에 제일 웃긴 이야기를 했다. 다들 그걸로 집에 갔다.", "The quiet one told the funniest story at the end. That's what everyone went home with."]
  ];
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(x => x.met && !K.abroad?.away?.(x.id) && (K.bonds?.level?.(x.id) || 0) >= 1).map(x => x.id);
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const pname = code => { const p = PLACES.find(x => x.id === code), B = bld(code); return (p ? p.ic + " " : "") + (B ? ((I18N?.lang === "en" && B.b.en) || B.b.n) : code); };
    const free = () => !S.cur && day() - S.last >= GAP;
    function plan(ids, place) {
      ids = [...new Set(ids)].filter(id => friends().includes(id)).slice(0, 4);
      if (!free() || ids.length < 2 || !bld(place) || hour() >= 21.5) return false;
      S.cur = { ids, place, d: day() }; save();
      K.bonds?.load?.();
      K.toast?.("🍻 " + L(`${ids.length}명에게 연락했어요. 오늘 18~22시, ${pname(place)} 앞.`, `Invited ${ids.length}. Tonight 18-22, outside ${pname(place)}.`), true);
      K.refreshGoals?.(); return true;
    }
    function scene() {
      const c = S.cur; if (!c) return;
      S.cur = null; S.last = day(); S.total++;
      const E = K.bonds?.edges?.() || [], lines = [], pairs = [];
      for (let i = 0; i < c.ids.length; i++) for (let j = i + 1; j < c.ids.length; j++) {
        const a = c.ids[i], b = c.ids[j], e = E.find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a));
        if (e) lines.push("💞 " + L(e[3], e[4] || e[3]));
        else { const k = [a, b].sort().join("|"), t = FIRST[(S.total + i + j) % FIRST.length]; if (!S.met[k]) { S.met[k] = 1; pairs.push(k); } lines.push("👋 " + L(t[0], t[1]).replaceAll("{a}", nm(a)).replaceAll("{b}", nm(b))); }
      }
      lines.push("🍻 " + P(TOPIC[S.total % TOPIC.length]));
      save();
      for (const id of c.ids) K.bonds?.add?.(id, 6, "gathering");
      const xp = 40 + 20 * c.ids.length; K.rpg?.addXP?.(xp, L("친구 모임", "Friends' gathering"));
      K.emit("gathering", { ids: c.ids, place: c.place, pairs: pairs.length });
      show(c, lines, xp); K.refreshGoals?.();
    }
    let dlg = null;
    function dialog() {
      if (dlg) return dlg;
      dlg = document.createElement("dialog"); dlg.id = "gathering";
      const css = document.createElement("style");
      css.textContent = "#gathering{width:min(460px,94vw);border:0;border-radius:16px;padding:16px;background:#1b2236;color:#eef2ff}#gathering h3{margin:0 0 8px}#gathering .sub{font-size:13px;opacity:.75}" +
        "#gathering .line{white-space:pre-line;background:#26304a;border-radius:10px;padding:9px 11px;margin:6px 0;line-height:1.5}" +
        "#gathering button{font:inherit;color:#eef2ff!important;background:#2e3a5a;border:1px solid #4a5a85;border-radius:10px;padding:7px 10px;margin:4px 4px 0 0;cursor:pointer}#gathering button.on{background:#f6c453;color:#1b2236!important}";
      document.head.append(css); document.body.append(dlg); return dlg;
    }
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function show(c, lines, xp) {
      const d = dialog(); d.textContent = "";
      d.append(el("h3", null, "🍻 " + L(`${pname(c.place)} 모임`, `Gathering at ${pname(c.place)}`)), el("p", "sub", c.ids.map(id => emo(id) + " " + nm(id)).join(", ")));
      for (const t of lines) d.append(el("div", "line", t));
      d.append(el("p", "sub", L(`모두 우정 +6, +${xp} XP`, `Friendship +6 each, +${xp} XP`)));
      const b = el("button", null, L("즐거웠다", "That was fun")); b.onclick = () => d.close(); d.append(b);
      if (!d.open) d.showModal();
    }
    function open() {
      K.bonds?.load?.(); const d = dialog(); d.textContent = "";
      d.append(el("h3", null, "🍻 " + L("친구 모임", "Friends' gathering")));
      if (S.cur) { d.append(el("p", null, L(`오늘 18~22시, ${pname(S.cur.place)} 앞에서 모여요: `, `Tonight 18-22 outside ${pname(S.cur.place)}: `) + S.cur.ids.map(nm).join(", "))); }
      else if (!free()) d.append(el("p", null, L(`모임은 사흘에 한 번. ${GAP - (day() - S.last)}일 뒤에 다시 불러요.`, `One gathering every three days. Try again in ${GAP - (day() - S.last)} day(s).`)));
      else {
        const fr = friends();
        if (fr.length < 2) d.append(el("p", null, L("친한 사이(우정 1단계)인 사람이 둘 이상 있어야 모일 수 있어요.", "You need at least two friends (friendship level 1) to gather.")));
        else if (hour() >= 21.5) d.append(el("p", null, L("오늘은 너무 늦었어요. 내일 불러요.", "Too late today. Try tomorrow.")));
        else {
          const pick = new Set(); let place = PLACES[0].id;
          d.append(el("p", "sub", L("부를 사람 2~4명", "Invite 2-4 people")));
          const pb = el("div");
          for (const id of fr) { const b = el("button", null, emo(id) + " " + nm(id)); b.type = "button"; b.dataset.who = id; b.onclick = () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 4) pick.add(id); b.classList.toggle("on", pick.has(id)); }; pb.append(b); }
          d.append(pb, el("p", "sub", L("장소 (오늘 18~22시)", "Place (tonight 18-22)")));
          const lb = el("div");
          for (const p of PLACES) { const b = el("button", p.id === place ? "on" : null, p.ic + " " + P(p.n)); b.type = "button"; b.dataset.place = p.id; b.onclick = () => { place = p.id; lb.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); }; lb.append(b); }
          d.append(lb);
          const go = el("button", null, L("단톡에 모임 공지", "Post to group chat")); go.dataset.go = "1"; go.style.marginTop = "10px";
          go.onclick = () => { if (pick.size < 2) return K.toast?.(L("두 명 이상 골라요.", "Pick at least two.")); if (plan([...pick], place)) open(); };
          d.append(go);
        }
      }
      const x = el("button", null, L("닫기", "Close")); x.onclick = () => d.close(); d.append(x);
      if (!d.open) d.showModal();
    }
    // 모임 장소 25m 안, 18~22시면 열린다. 날이 지나면 취소.
    let acc = 0;
    function check() {
      const c = S.cur; if (!c) return false;
      if (c.d !== day() || (hour() >= 22 && c.d === day())) { S.cur = null; save(); K.toast?.("🍻 " + L("모임 시간이 지나 흐지부지됐어요.", "The gathering fizzled out. Too late.")); K.refreshGoals?.(); return false; }
      const B = bld(c.place), p = K.player?.pos; if (!B || !p) return false;
      if (hour() >= 18 && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 25 && !K.vehicles?.active && !document.querySelector("dialog[open]")) { scene(); return true; }
      return false;
    }
    K.onFrame(dt => { if (S.cur && (acc += dt) > 1) { acc = 0; check(); } });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null; const B = bld(c.place);
      return { ic: "🍻", color: "#f6c453", t: L(`친구 모임: ${pname(c.place)}`, `Gathering: ${pname(c.place)}`), m: (hour() < 18 ? L("18시부터, ", "From 18:00, ") : L("22시까지, ", "Until 22:00, ")) + c.ids.map(nm).join(", "), ...(B ? { x: B.c[0], z: B.c[1] } : {}) };
    });
    K.gathering = { open, plan, cur: () => S.cur, check, get state() { return S; } };
  });
})();
