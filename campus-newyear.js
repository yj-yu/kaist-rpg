/* campus-newyear.js: 🌅 새해 첫 해돋이와 새해 다짐. 1월 1~3일 새벽 5~8시, 대덕 송촌 동네(계족산 쪽, 300m)에서 해마다 한 번.
   - 친구를 셋까지 데려가 해 뜨는 걸 본다. 친구마다 빌어 줄 소원 셋(건강, 시험, 행복) 가운데 하나를 고른다. 친구가 바라던 것이면 +4, 아니면 +2.
   - 새해 다짐 하나를 고른다(달리기 다섯 번, 책 두 권, 봉사 두 번, 요리 다섯 번, 빙상장 세 번). 30일 안에 해내면 XP 100과 다짐 수첩.
     못 해내도 다짐은 끝나고 작은 위로를 받는다. 다짐 진행은 목표판에 뜬다.
   이벤트 newYearSun {ids, hits, year}, resolution {id, done}
   API: KRPG.newYear = {open(), sunrise(ids, wishes), resolve(id), today(), RES, state}  저장 "kaist.newyear.v1"  끄기 ?newyear=0, 시험 ?nyany=1(날짜, 자리, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]newyear=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.newyear.v1", ANY = /[?&]nyany=1\b/.test(location.search), PLACE = "daedeok-songchon", DAYS = 30;
  const WISH = [["💪 건강", "💪 Health"], ["📚 시험 잘 보기", "📚 Acing exams"], ["🍀 행복", "🍀 Happiness"]];
  // 다짐: [아이콘, 이름, 이벤트, 횟수]
  const RES = {
    run: ["🏃", ["달리기 다섯 번", "Run five times"], "runDone", 5],
    book: ["📖", ["책 두 권 다 읽기", "Finish two books"], "bookRead", 2],
    volunteer: ["🤲", ["봉사 두 번", "Volunteer twice"], "volunteer", 2],
    cook: ["🍳", ["직접 요리 다섯 번", "Cook five meals"], "cook", 5],
    skate: ["⛸️", ["빙상장 세 번", "Go skating three times"], "skate", 3]
  };
  let S = { years: {}, res: null, kept: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 6;
    const cal = () => K.clock?.calendar || { year: 2027, month: 1, date: 1 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const season = () => ANY || (cal().month === 1 && cal().date <= 3);
    const dawn = () => ANY || (h() >= 5 && h() < 8);
    const yr = () => String(cal().year);
    const today = () => season() && !S.years[yr()];
    const favWish = id => mix("wish:" + id) % WISH.length;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.resolution_note) K.bag.ITEMS.resolution_note = { ic: "📝", n: ["새해 다짐 수첩", "Resolution notebook"], price: 0, buff: 10, d: ["새해 다짐을 지켜 낸 기록. 보면 10분 동안 XP +10%", "Proof you kept a New Year's resolution. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    // ids: 같이 간 친구(셋까지), wishes: 친구별 소원 번호 {id: i}
    function sunrise(ids, wishes) {
      if (!today() || !near() || !dawn()) return null;
      const fs = friends(); ids = [...new Set(ids || [])].filter(id => fs.includes(id)).slice(0, 3);
      let hits = 0;
      for (const id of ids) { const w = wishes?.[id], hit = w === favWish(id); if (hit) hits++; K.bonds?.add?.(id, hit ? 4 : 2, "newyear"); }
      S.years[yr()] = { ids, hits }; S.n++; save();
      K.life?.add?.("fun", 20); if (ids.length) K.life?.add?.("social", 20);
      K.rpg?.addXP?.(30 + hits * 5, L("새해 해돋이", "New Year sunrise"));
      K.emit("newYearSun", { ids, hits, year: +yr() });
      return { ids, hits };
    }
    function resolve(id) {
      if (!RES[id] || S.res || !S.years[yr()] || S.years[yr()].res) return false;
      S.res = { id, n: 0, until: d() + DAYS }; S.years[yr()].res = id; save(); return true;
    }
    function end(done) {
      const r = S.res; if (!r) return; S.res = null;
      if (done) { S.kept++; reg(); K.bag?.add?.("resolution_note", 1); K.rpg?.addXP?.(100, L("새해 다짐 지킴", "Resolution kept")); K.toast?.(L(`📝 새해 다짐을 지켜 냈다: ${P(RES[r.id][1])}. XP +100`, `📝 You kept your resolution: "${P(RES[r.id][1])}"! +100 XP`), true); }
      else { K.rpg?.addXP?.(10, L("새해 다짐", "Resolution")); K.toast?.(L("📝 새해 다짐은 반쯤 지켰다. 작심삼일도 열 번 하면 한 달이다.", "📝 Half a resolution kept. Ten fresh starts make a month."), true); }
      save(); K.emit("resolution", { id: r.id, done });
    }
    for (const [id, x] of Object.entries(RES)) K.on(x[2], () => { const r = S.res; if (!r || r.id !== id) return; if (d() > r.until) return end(false); r.n++; save(); if (r.n >= x[3]) end(true); });
    // 기한 지나면 끝내기(하루에 한 번 정도 확인)
    let last = -1;
    K.onFrame?.(() => { if (!S.res || d() === last) return; last = d(); if (d() > S.res.until) end(false); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.res) { const x = RES[S.res.id]; return { ic: "📝", color: "#d4a373", t: L("새해 다짐", "New Year's resolution"), m: L(`${x[0]} ${P(x[1])}: ${S.res.n}/${x[3]}, ${Math.max(0, S.res.until - d())}일 남음`, `${x[0]} ${P(x[1])}: ${S.res.n}/${x[3]}, ${Math.max(0, S.res.until - d())} days left`), go: () => open() }; }
      if (!today()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return q ? { ic: "🌅", color: "#f4a261", t: L("새해 첫 해돋이", "First sunrise of the year"), m: L("계족산 쪽, 새벽 5~8시", "Gyejoksan side, 5-8 a.m."), x: q.x, z: q.z, place: pname() } : null;
    });
    // 화면
    let dialog = null, sel = [], wish = {};
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "newyear"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function resPick(parts) {
      parts.push(el("p", null, L("올해 다짐을 하나 정해요. 30일 안에 해내 봐요.", "Pick one resolution for the year. Try to keep it within 30 days.")));
      for (const [id, x] of Object.entries(RES)) { const b = btn(`${x[0]} ${P(x[1])}`, () => { if (resolve(id)) open(el("p", "say", L("수첩 첫 장에 크게 적었다. 목표판에서 확인할 수 있어요.", "You write it big on the first page. Track it on the goal board."))); }); b.dataset.res = id; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
    }
    function open(last) {
      const parts = [el("h2", null, L("🌅 새해 첫 해돋이", "🌅 First sunrise of the year"))];
      if (last) parts.push(last);
      { const lw = K.yearEnd?.lastWish?.(); if (lw) parts.push(el("p", "sub", L(`📅 작년의 나: "${lw}"`, `📅 Last year's me: "${lw}"`))); }
      const y = S.years[yr()];
      if (S.res) { const x = RES[S.res.id]; parts.push(el("p", null, L(`올해 다짐: ${x[0]} ${P(x[1])} (${S.res.n}/${x[3]}, ${Math.max(0, S.res.until - d())}일 남음)`, `This year's resolution: ${x[0]} ${P(x[1])} (${S.res.n}/${x[3]}, ${Math.max(0, S.res.until - d())} days left)`))); }
      else if (y && !y.res && season()) resPick(parts);
      else if (y) parts.push(el("p", null, L("올해 해돋이는 봤어요. 내년 1월 1일에 또 만나요.", "You've seen this year's sunrise. See you next January 1.")));
      else if (!season()) parts.push(el("p", null, L("1월 1~3일 새벽에 계족산 쪽에서 새해 첫 해를 볼 수 있어요.", "On January 1-3 at dawn you can watch the first sunrise from the Gyejoksan side.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 쪽 계족산에서 열어요. 새벽 5~8시.`, `Open this on Gyejoksan near ${pname()}. 5-8 a.m.`)));
      else if (!dawn()) parts.push(el("p", null, L("해는 새벽에 떠요. 5~8시에 와요.", "The sun rises at dawn. Come 5-8 a.m.")));
      else {
        parts.push(el("p", null, L("산등성이에 사람들이 줄지어 서 있다. 입김이 하얗다. 동쪽 하늘 끝이 붉어지기 시작한다.", "People line the ridge. Breath fogs in the cold. The eastern edge of the sky starts to glow.")));
        const fs = friends();
        if (fs.length) {
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 8)) { const on = sel.includes(id); const b = btn(`${on ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { sel = on ? sel.filter(x => x !== id) : sel.length < 3 ? [...sel, id] : sel; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(el("p", "sub", L("같이 본 친구(셋까지)", "Friends with you (up to three)")), fb);
          for (const id of sel) {
            const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:4px";
            const kw = K.friendNote?.known?.(id)?.wish;
            row.append(el("span", null, L(`${nm(id)}에게 빌어 줄 소원:`, `Wish for ${nm(id)}:`) + (kw != null ? L(` 💡 작년엔 ${P(WISH[kw])}`, ` 💡 last year: ${P(WISH[kw])}`) : "")));
            WISH.forEach((w, i) => { const b = btn(`${wish[id] === i ? "✅ " : ""}${P(w)}`, () => { wish[id] = i; open(); }); b.dataset.wish = id + ":" + i; row.append(b); });
            parts.push(row);
          }
        }
        const go = btn(L("🌅 해 뜨는 걸 보기", "🌅 Watch the sunrise"), () => {
          const r = sunrise(sel, wish); if (!r) return;
          const p = el("div"); p.append(el("p", "say", L("해가 산 너머로 고개를 내밀자 여기저기서 박수가 터졌다.", "As the sun peeks over the ridge, applause breaks out all around.")));
          for (const id of r.ids) p.append(el("p", "sub", wish[id] === favWish(id) ? L(`${nm(id)}: "어떻게 알았어? 그게 제일 바라던 거야."`, `${nm(id)}: "How did you know? That's exactly what I wanted."`) : L(`${nm(id)}: "고마워. 너도 그거 꼭 이뤄."`, `${nm(id)}: "Thanks. I hope you get it too."`)));
          p.id = "ny-sun"; sel = []; wish = {}; open(p);
        });
        go.id = "ny-go"; go.style.marginTop = "8px"; parts.push(go);
      }
      frame(parts);
    }
    K.newYear = { open, sunrise, resolve, today, favWish, RES, get state() { return S; } };
  });
})();
