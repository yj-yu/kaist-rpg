/* campus-graduate.js: 🎓 졸업 요건과 졸업식(이 게임의 엔딩). 여러 활동을 한데 묶는 긴 목표.
   - 요건 여덟: 전공(시험 B 이상 4번), 교양(도서관 책 5권), 연구(URP 포스터), 협업(팀 프로젝트 2번), 봉사(길 안내 10번이나 멘토링 끝),
     인간관계(절친 3명), 대전 시민(시내 동네 8곳), 이야기(메인 이야기 1부 끝).
   - 대강당(E15) 건물 카드와 '나의 기록'에서 요건표를 본다. 다 채우면 목표판에 '졸업식'이 뜨고, 친한 사람들이 축하하는 졸업식 장면.
   - 졸업 뒤 갈 길을 고른다(대학원, 취업, 창업, 세계 여행). 칭호와 XP 1000. 그 뒤에도 계속 놀 수 있다(졸업생으로).
   이벤트 graduate {path}
   API: KRPG.graduate = {reqs(), ready(), open(), ceremony(force), choose(path), state}  저장 "kaist.graduate.v1" {done, path, day}  끄기 ?graduate=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]graduate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.graduate.v1";
  let S = { done: false, path: null, day: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const PATHS = {
    grad: { ic: "🔬", n: ["대학원 진학", "Grad school"], say: ["사수가 옆자리를 정말 비워 뒀다. 농담이 아니었다.", "Your mentor really saved the desk next to theirs. It wasn't a joke."] },
    job: { ic: "💼", n: ["취업", "A job"], say: ["첫 출근 날, 사원증 사진이 학생증 사진보다 덜 피곤해 보인다.", "On day one, your badge photo looks less tired than your student ID."] },
    startup: { ic: "🚀", n: ["창업", "A startup"], say: ["열일곱 번째 피벗 선배가 공동 창업자 자리를 제안했다. 열여덟 번째 피벗이다.", "The Pivot senior offered you a co-founder seat. Pivot number eighteen."] },
    travel: { ic: "🧳", n: ["세계 여행", "Travel the world"], say: ["배낭 하나와 거위 사진 한 장. 공항에서 첫 엽서를 쓴다.", "One backpack and one goose photo. You write the first postcard at the airport."] }
  };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    function reqs() {
      const g = (K.exams?.state?.grades || []).filter(x => x.kind !== "mock" && ["A+", "A", "B"].includes(x.g)).length;
      const best = met().filter(id => (K.bonds?.level?.(id) || 0) >= 3).length;
      const ask = K.askway?.state?.total || 0, ment = !!K.mentee?.state?.end || (K.volunteer?.state?.hours || 0) >= 10;
      return [
        { id: "major", ic: "📄", n: ["전공: 시험 B 이상 4번", "Major: B or better on 4 exams"], v: g, need: 4 },
        { id: "liberal", ic: "📚", n: ["교양: 도서관 책 5권", "Liberal arts: 5 library books"], v: K.books?.state?.total || 0, need: 5 },
        { id: "research", ic: "🔬", n: ["연구: URP 포스터 발표", "Research: a URP poster"], v: K.urp?.state?.letters || 0, need: 1 },
        { id: "team", ic: "👥", n: ["협업: 팀 프로젝트 2번", "Teamwork: 2 team projects"], v: K.teamProj?.state?.total || 0, need: 2 },
        { id: "service", ic: "🤲", n: ["봉사: 길 안내 10번, 멘토링 끝, 시내 봉사 10시간 중 하나", "Service: guide 10 people, finish mentoring, or volunteer 10 hours"], v: ment ? 10 : Math.min(10, ask), need: 10 },
        { id: "people", ic: "💜", n: ["인간관계: 절친 3명", "People: 3 best friends"], v: best, need: 3 },
        { id: "city", ic: "🚌", n: ["대전 시민: 시내 동네 8곳", "Daejeon local: 8 neighborhoods"], v: Object.keys(K.transit?.state?.seen || {}).length, need: 8 },
        { id: "story", ic: "🌟", n: ["이야기: 메인 이야기 1부 끝", "Story: finish main story part 1"], v: Math.min(6, K.mainstory?.state?.ch || 0), need: 6 }
      ];
    }
    // 명예 표창: 요건은 아니고, 채운 만큼 졸업 때 XP +100씩
    const honors = () => [
      { id: "vol", ic: "🤲", n: ["봉사 30시간", "30 volunteer hours"], ok: (K.volunteer?.state?.hours || 0) >= 30 },
      { id: "sport", ic: "🏆", n: ["학과 리그 우승", "Department league champion"], ok: !!K.sportsDay?.state?.trophy },
      { id: "case", ic: "🔍", n: ["시내 사건 넷 해결", "All four city cases"], ok: (K.cityCase?.state?.solved || 0) >= 4 },
      { id: "cap", ic: "🎓", n: ["전공 캡스톤 발표", "Major capstone"], ok: Object.keys(K.major?.state?.done || {}).length > 0 },
      { id: "schol", ic: "🏅", n: ["전액 장학금", "Full scholarship"], ok: Object.values(K.scholarship?.state?.got || {}).some(v => v >= 50000) },
      { id: "elli", ic: "🌍", n: ["엘리 배웅", "Saw Elli off"], ok: !!K.langEx?.state?.done && (K.langEx?.state?.n || 0) >= 8 }
    ];
    const ready = () => !S.done && reqs().every(r => r.v >= r.need);
    let dialog = null;
    const css = el("style");
    css.textContent = "#graduate .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#graduate ul{list-style:none;padding:0;margin:8px 0}#graduate li{display:flex;justify-content:space-between;gap:8px;padding:7px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px}#graduate li.ok{background:#1f3a2c}#graduate li b{color:#f2cc8f}"
      + "#graduate .say{white-space:pre-line;background:#2b2440;border:1px solid #b388eb;border-radius:12px;padding:10px 12px;margin:8px 0;line-height:1.6}#graduate .opts{display:flex;flex-direction:column;gap:6px}#graduate .opts button{text-align:left}#graduate button{color:#eef2ff!important}#graduate .cap{font-size:46px;text-align:center}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "graduate"; dialog.addEventListener("click", e => { if (e.target === dialog && !dialog.dataset.lock) dialog.close(); }); document.body.append(dialog); }
      dialog.dataset.lock = lock ? "1" : "";
      if (!lock) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const rs = reqs(), n = rs.filter(r => r.v >= r.need).length, parts = [el("h2", null, L("🎓 졸업 요건", "🎓 Graduation requirements"))];
      if (S.done) parts.push(el("p", null, L(`${PATHS[S.path]?.ic || "🎓"} 졸업했어요! 지금은 ${P(PATHS[S.path]?.n || ["졸업생", "Alumni"])}의 길. 캠퍼스는 언제든 돌아와도 돼요.`, `${PATHS[S.path]?.ic || "🎓"} You graduated! Now on the ${P(PATHS[S.path]?.n || ["졸업생", "Alumni"])} path. Campus is always here.`)));
      else parts.push(el("p", "sub", L(`${n}/${rs.length} 채움. 다 채우면 졸업식이 열려요.`, `${n}/${rs.length} done. Fill them all to hold your graduation.`)));
      const ul = el("ul");
      for (const r of rs) { const li = el("li", r.v >= r.need ? "ok" : ""); li.dataset.req = r.id; li.append(el("span", null, `${r.v >= r.need ? "✅" : r.ic} ${P(r.n)}`), el("b", null, `${Math.min(r.v, r.need)}/${r.need}`)); ul.append(li); }
      parts.push(ul);
      const hs = honors(), hn = hs.filter(h => h.ok).length;
      parts.push(el("p", "sub", L(`🏅 명예 표창 ${hn}/${hs.length} (졸업 때 하나에 XP +100): `, `🏅 Honors ${hn}/${hs.length} (+100 XP each at graduation): `) + hs.map(h => `${h.ok ? "✅" : h.ic} ${P(h.n)}`).join(", ")));
      if (ready()) { const r = el("div", "row"), b = btn(L("🎓 졸업식 하러 가기", "🎓 Hold the ceremony"), () => ceremony()); b.id = "grad-go"; r.append(b); parts.push(r); }
      frame(parts);
      return n;
    }
    function ceremony(force) {
      if (S.done || (!force && !ready())) return false;
      const fs = met().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 5);
      const LINES = [["\"축하해! 학사모 던질 때 내 쪽으로 던지지 마.\"", "\"Congrats! Don't throw your cap my way.\""], ["\"처음 만났을 때 길 잃고 있던 게 엊그제 같은데.\"", "\"Feels like yesterday you were lost on campus.\""], ["\"사진 찍자. 거위도 같이.\"", "\"Photo time. Get the geese in too.\""], ["\"졸업해도 학식 먹으러 와. 메뉴는 내가 알려 줄게.\"", "\"Come back for cafeteria food. I'll tell you the menu.\""], ["\"너 덕분에 내 학교생활도 재밌었어.\"", "\"You made my campus life fun too.\""]];
      const parts = [el("div", "cap", "🎓"), el("h2", null, L("학위수여식", "Commencement")), el("p", null, L("대강당이 꽉 찼다. 이름이 불리고 단상에 오른다. 박수 소리 사이로 아는 목소리들이 들린다.", "The auditorium is packed. Your name is called and you walk up. Among the applause, familiar voices."))];
      if (fs.length) parts.push(el("div", "say", fs.map((id, i) => `${emo(id)} ${nm(id)}: ` + P(LINES[i % LINES.length])).join("\n")));
      parts.push(el("p", null, L("이제 어디로 갈까요?", "Where to next?")));
      const box = el("div", "opts");
      for (const [k, p] of Object.entries(PATHS)) { const b = btn(`${p.ic} ${P(p.n)}`, () => choose(k)); b.dataset.path = k; box.append(b); }
      parts.push(box); frame(parts, true);
      return true;
    }
    function choose(path) {
      if (S.done || !PATHS[path]) return false;
      S.done = true; S.path = path; S.day = K.clock?.day ?? 0; save();
      for (const id of met().filter(id => (K.bonds?.level?.(id) || 0) >= 2)) K.bonds?.add?.(id, 5, "graduate");
      K.rpg?.addXP?.(1000, L("졸업", "Graduation"));
      const hon = honors().filter(h => h.ok).length; S.honors = hon; save(); if (hon) K.rpg?.addXP?.(hon * 100, L("명예 표창", "Honors"));
      K.emit("graduate", { path }); K.refreshGoals?.();
      const p = PATHS[path];
      frame([el("div", "cap", p.ic), el("h2", null, L(`${P(p.n)}의 길`, `The ${P(p.n)} path`)), el("p", null, P(p.say)), el("p", "sub", L("XP +1000. 졸업생이 되어도 캠퍼스와 대전은 그대로예요. 계속 놀아요.", "+1000 XP. Campus and Daejeon are still here after graduation. Keep playing."))]);
      return true;
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E15") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#grad-card")?.remove();
      const box = el("div", "fact"); box.id = "grad-card";
      const b = btn(S.done ? L("🎓 졸업 기록", "🎓 Graduation record") : ready() ? L("🎓 졸업식 열기", "🎓 Hold graduation") : L("🎓 졸업 요건 보기", "🎓 Graduation requirements"), () => { K.closeCard?.(); open(); }); b.id = "grad-open"; box.append(b); row.before(box);
    });
    let rd = false, acc = 0;
    K.onFrame?.(dt => { acc += dt || 0; if (acc < 8) return; acc = 0; const r = ready(); if (r && !rd) { K.toast?.("🎓 " + L("졸업 요건을 다 채웠어요! 대강당(E15)이나 목표판에서 졸업식을 열어요.", "All graduation requirements met! Hold the ceremony at the auditorium (E15) or from the goals panel."), true); K.refreshGoals?.(); } rd = r; });
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎓", color: "#f2cc8f", t: L("졸업식", "Graduation"), m: L("요건을 다 채웠어요. 눌러서 졸업식", "Requirements met. Tap for the ceremony"), go: () => open() } : null);
    K.graduate = { reqs, honors, ready, open, ceremony, choose, get state() { return S; }, PATHS };
  });
})();
