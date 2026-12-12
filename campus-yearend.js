/* campus-yearend.js: 📅 한 해 돌아보기. 게임 달력이 12월 30~31일이면 목표판에 뜬다(어디서든, 한 해에 한 번).
   - 올해 가장 가까워진 친구 셋(인맥 점수), 제일 자주 간 동네(단골 동네), 끝낸 시내 이야기 수, 받은 칭호 수, 스크랩북에서 고른 장면 셋을 한 장에 모은다.
   - 마지막에 내년에 하고 싶은 일 하나를 고른다. 새해 해돋이 창(campus-newyear.js)에 "작년의 나"로 다시 나온다(lastWish).
   - 가장 가까운 친구 셋에게 한 해 고마웠다는 문자를 보낼 수 있다(+2).
   이벤트 yearEnd {year, wish, thanked}
   API: KRPG.yearEnd = {open(), finish(wish, thank), summary(), WISHES, state}  저장 "kaist.yearend.v1"  끄기 ?yearend=0, 시험 ?yearany=1(날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]yearend=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.yearend.v1", ANY = /[?&]yearany=1\b/.test(location.search);
  const WISHES = { friends: ["🤝 친구들과 더 자주 놀기", "🤝 Hang out with friends more"], city: ["🚌 대전 구석구석 더 다니기", "🚌 Explore more of Daejeon"], study: ["📚 공부 제대로 해 보기", "📚 Really hit the books"], make: ["🎨 뭔가 직접 만들어 보기", "🎨 Make things with my own hands"] };
  let S = { years: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, years: o.years || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 12, date: 31 };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const yr = () => String(cal().year);
    const isTime = () => ANY || (cal().month === 12 && cal().date >= 30);
    const today = () => isTime() && !S.years[yr()];
    function summary() {
      const met = (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
      const top = met.map(id => [id, K.bonds?.score?.(id) || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      const hp = K.hoods?.state?.pts || {}, hood = Object.entries(hp).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      const stories = K.citizen?.stories?.()?.length || 0;
      const titles = Object.keys(K.titles?.state?.got || {}).length;
      const pages = K.scrapbook?.list?.() || [];
      const picks = pages.length <= 3 ? pages : [pages[0], pages[Math.floor(pages.length / 2)], pages[pages.length - 1]];
      return { top, hood, stories, titles, pages: pages.length, picks, met: met.length };
    }
    function finish(wish, thank) {
      if (!today() || !WISHES[wish]) return null;
      const sm = summary(), thanked = thank ? sm.top.slice() : [];
      for (const id of thanked) K.bonds?.add?.(id, 2, "yearEnd");
      S.years[yr()] = { wish, top: sm.top, hood: sm.hood }; save();
      K.rpg?.addXP?.(50, L("한 해 돌아보기", "Year in review"));
      K.emit("yearEnd", { year: +yr(), wish, thanked });
      return { sm, thanked };
    }
    // 새해 해돋이 창에 작년 다짐을 보여 준다
    const lastWish = () => { const y = S.years[String(cal().year - 1)]; return y && WISHES[y.wish] ? y.wish : null; };
    (K.goalHooks = K.goalHooks || []).push(() => today() ? { ic: "📅", color: "#8e7dbe", t: L("한 해 돌아보기", "Year in review"), m: L("올해를 한 장에 모아 봐요", "Put the whole year on one page"), go: () => open() } : null);
    // 화면
    let dialog = null, wish = null, thank = true;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "yearend"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L(`📅 ${yr()}년 돌아보기`, `📅 ${yr()} in review`))];
      if (last) { parts.push(last); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("12월 30~31일에 한 해를 돌아볼 수 있어요.", "You can look back on the year on December 30-31."))); return frame(parts); }
      const sm = summary(), y = S.years[yr()];
      const box = el("div", "fact"); box.id = "ye-card";
      box.append(el("p", null, sm.top.length ? L(`가장 가까워진 친구: ${sm.top.map(id => `${emo(id)} ${nm(id)}`).join(", ")}`, `Closest friends: ${sm.top.map(id => `${emo(id)} ${nm(id)}`).join(", ")}`) : L("올해는 아직 가까워진 친구가 없어요.", "No close friends yet this year.")));
      if (sm.hood) box.append(el("p", null, L(`제일 자주 간 동네: ${K.transit?.nameOf?.(sm.hood) || sm.hood}`, `Most visited district: ${K.transit?.nameOf?.(sm.hood) || sm.hood}`)));
      box.append(el("p", null, L(`만난 사람 ${sm.met}명, 끝낸 시내 이야기 ${sm.stories}개, 칭호 ${sm.titles}개, 스크랩북 ${sm.pages}장`, `${sm.met} people met, ${sm.stories} city stories, ${sm.titles} titles, ${sm.pages} scrapbook pages`)));
      for (const p of sm.picks) box.append(el("p", "sub", `${p.ic} ${L(p.ko, p.en)}`));
      parts.push(box);
      if (y) { parts.push(el("p", null, L(`내년 다짐: ${P(WISHES[y.wish])}`, `Next year: ${P(WISHES[y.wish])}`))); return frame(parts); }
      parts.push(el("p", "sub", L("내년에 하고 싶은 일 하나", "One thing for next year")));
      const wr = el("div"); wr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const [k, v] of Object.entries(WISHES)) { const b = btn(`${wish === k ? "✅ " : ""}${P(v)}`, () => { wish = k; open(); }); b.dataset.wish = k; wr.append(b); }
      parts.push(wr);
      if (sm.top.length) { const t = btn(`${thank ? "✅" : "⬜"} ${L("가까운 친구들에게 고마웠다는 문자 보내기", "Text my closest friends a thank-you")}`, () => { thank = !thank; open(); }); t.id = "ye-thank"; parts.push(t); }
      const go = btn(L("📅 올해 마무리", "📅 Close out the year"), () => { if (!wish) return K.toast?.(L("내년에 하고 싶은 일을 골라요.", "Pick one thing for next year.")); const r = finish(wish, thank); if (!r) return; const p = el("div"); p.id = "ye-done"; p.append(el("p", "say", L("수첩 마지막 장에 적었다. 내년의 내가 읽을 것이다.", "You write it on the last page of your notebook. Next year's you will read it."))); for (const id of r.thanked) p.append(el("p", "sub", L(`${emo(id)} ${nm(id)}: "나도 고마웠어. 내년에도 잘 부탁해!"`, `${emo(id)} ${nm(id)}: "Thank you too. Let's do it again next year!"`))); wish = null; open(p); });
      go.id = "ye-go"; go.style.marginTop = "8px"; parts.push(go);
      frame(parts);
    }
    K.yearEnd = { open, finish, summary, lastWish: () => { const w = lastWish(); return w ? P(WISHES[w]) : null; }, WISHES, get state() { return S; } };
  });
})();
