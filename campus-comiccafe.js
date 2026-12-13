/* campus-comiccafe.js: 📚 은행동 만화카페. 대흥, 은행, 선화 동네(daeheung-eunhaeng-seonhwa) 정류장 300m 안, 11~23시, 두 시간 6000원, 하루 한 번.
   - 지어낸 만화 여섯 편 가운데 하나를 골라 읽는다. 두 시간에 여덟 권. 라면을 시키면 배는 차지만 세 권 덜 읽는다. 읽은 권수는 이어진다.
   - 친구(우정 1단계 이상)와 가면 친구도 한 편을 읽고, 끝나고 서로 소개한다. 친구가 내 만화를 물을 때 결말을 말해 버리면(스포) 우정 0, 아니면 +1(why "comic").
   - 한 편을 다 읽으면 기록, 여섯 편 다 읽으면 칭호.
   이벤트 comicCafe {vols, series, finished, mate, spoil, done}
   API: KRPG.comicCafe = {open(), go(series, mate, ramen), talk(i), SERIES, state}  저장 "kaist.comiccafe.v1"  끄기 ?comiccafe=0, 시험 ?comiccafeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]comiccafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.comiccafe.v1", ANY = /[?&]comiccafeany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", FEE = 6000, PER = 8, RAMEN = 3;
  // id, 아이콘, 제목, 장르, 권수, [소개 셋: [말, 스포 여부]]
  const SERIES = [
    ["hero", "🏪", ["편의점 용사", "The Convenience Store Hero"], ["판타지 개그", "Fantasy comedy"], 12, [[["마왕이 야간 알바 면접을 보러 와. 첫 권부터 웃겨.", "The demon lord shows up for a night-shift interview. Funny from volume one."], 0], [["그림체가 귀여운데 싸움 장면은 진짜 멋있어.", "Cute art, but the fight scenes are seriously cool."], 0], [["결국 점장이 진짜 용사였더라.", "Turns out the store manager was the real hero all along."], 1]]],
    ["otter", "🦦", ["갑천 수달 탐정", "Otter Detective of the Gapcheon"], ["추리", "Mystery"], 16, [[["수달이 다리 밑 사건을 푸는데, 대전 동네가 다 나와.", "An otter solves cases under the bridges, and every Daejeon neighborhood shows up."], 0], [["단서를 같이 맞혀 보는 재미가 있어.", "It's fun guessing the clues along with it."], 0], [["범인은 처음부터 있던 왜가리야.", "The culprit is the heron who's been there since chapter one."], 1]]],
    ["lab", "🧪", ["새벽 세 시 연구실", "3 A.M. Lab"], ["일상", "Slice of life"], 10, [[["대학원생들 밤샘 이야기인데 너무 우리 얘기야.", "Grad students pulling all-nighters. It's basically us."], 0], [["실험 망하는 장면에서 같이 울었어.", "I cried along when their experiment failed."], 0], [["마지막에 논문 떨어지고 다 같이 바다 가.", "In the end the paper gets rejected and they all go to the sea."], 1]]],
    ["courier", "🚀", ["우주 택배 기사", "Space Courier"], ["SF", "Sci-fi"], 24, [[["행성마다 주소 체계가 달라서 배달이 모험이 돼.", "Every planet has its own address system, so each delivery is an adventure."], 0], [["우주선 그림이 엄청 자세해.", "The spaceship art is super detailed."], 0], [["마지막 택배 상자 안엔 주인공 어릴 때 편지가 있어.", "The last package holds a letter from the hero's childhood."], 1]]],
    ["cat", "🐈", ["고양이 왕국 재무부", "Ministry of Finance, Cat Kingdom"], ["정치 개그", "Political comedy"], 8, [[["고양이들이 예산을 짜는데 다 츄르에 써.", "Cats draft a budget and spend it all on treats."], 0], [["짧아서 하루면 다 읽어.", "It's short, you'll finish it in a day."], 0], [["결국 강아지 나라랑 무역 협정 맺어.", "They end up signing a trade deal with the dog nation."], 1]]],
    ["ghost", "👻", ["막차의 유령", "Ghost of the Last Bus"], ["미스터리", "Mystery"], 14, [[["막차에만 타는 손님 이야기. 무섭다기보다 따뜻해.", "About a passenger who only rides the last bus. More warm than scary."], 0], [["대전 버스 노선이 진짜처럼 나와.", "The Daejeon bus routes feel real."], 0], [["유령은 사실 은퇴한 버스 기사님이야.", "The ghost is actually a retired bus driver."], 1]]]
  ];
  let S = { day: -1, read: {}, done: {}, n: 0, cur: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("은행동", "Eunhaeng-dong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 11 && h() < 23);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const ser = id => SERIES.find(s => s[0] === id);
    function go(series, mate, ramen) {
      const s = ser(series); if (!s || S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (K.wallet && !K.wallet.spend(FEE + (ramen ? 4000 : 0), L("만화카페", "Comic cafe"))) return null;
      const had = S.read[series] || 0, vols = Math.min(s[4] - had, PER - (ramen ? RAMEN : 0));
      S.read[series] = had + vols; S.day = d();
      const finished = S.read[series] >= s[4] && !S.done[series];
      if (finished) S.done[series] = 1;
      K.clock?.advance?.(120);
      if (ramen) K.life?.add?.("hunger", 50);
      K.life?.add?.("fun", 12 + vols);
      K.rpg?.addXP?.(10 + vols * 3 + (finished ? 30 : 0), L("만화카페", "Comic cafe"));
      const theirs = mate ? SERIES[mix(`${d()}:${mate}:comic`) % SERIES.length][0] : null;
      S.cur = { series, vols, finished, mate: mate || null, theirs, ramen: !!ramen }; S.n++; save();
      if (!mate) return end(null);
      return S.cur;
    }
    function talk(i) {
      const c = S.cur; if (!c || !c.mate) return null;
      const line = ser(c.series)[5][i]; if (!line) return null;
      const spoil = !!line[1];
      if (!spoil) K.bonds?.add?.(c.mate, 1, "comic");
      return end(spoil, P(line[0]));
    }
    function end(spoil, said) {
      const c = S.cur; S.cur = null; save();
      const done = Object.keys(S.done).length;
      K.emit("comicCafe", { vols: c.vols, series: c.series, finished: c.finished, mate: c.mate, spoil: !!spoil, done });
      return { vols: c.vols, finished: c.finished, spoil: !!spoil, said, theirs: c.theirs, done };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "comiccafe"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("📚 은행동 만화카페", "📚 Eunhaeng-dong comic cafe")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    let pickMate = null, pickRamen = false;
    const shelf = () => el("p", "sub", SERIES.map(s => `${s[1]} ${S.read[s[0]] || 0}/${s[4]}${S.done[s[0]] ? "✓" : ""}`).join("  "));
    function open(msg) {
      const c = S.cur, parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "comiccafe-say"; parts.push(m); }
      if (c && c.mate) {
        const s = ser(c.series), t = ser(c.theirs);
        parts.push(el("p", null, L(`${P(s[2])} ${c.vols}권을 읽었다.`, `You read ${c.vols} volumes of ${P(s[2])}.`) + (c.finished ? L(" 완결까지 다 봤다!", " All the way to the end!") : "")));
        parts.push(el("p", null, L(`${nm(c.mate)}의 손엔 ${t[1]} ${P(t[2])}. "너 그거 어때? 나도 볼까?"`, `${nm(c.mate)} was hooked on ${t[1]} ${P(t[2])}. "How's yours? Should I read it?"`)));
        const order = [0, 1, 2].sort((a, b) => mix(`${c.series}:${a}`) - mix(`${c.series}:${b}`));
        order.forEach(i => { const b = btn(P(s[5][i][0]), () => { const r = talk(i); open(r.spoil ? L(`${nm(c.mate)}: "아아악! 그걸 말하면 어떡해!" 귀를 막는다.`, `${nm(c.mate)}: "Noooo! Why would you tell me that!" Hands over ears.`) : L(`${nm(c.mate)}: "오, 다음에 와서 그거 읽어야겠다."`, `${nm(c.mate)}: "Ooh, I'm reading that next time."`)); }); b.dataset.talk = i; parts.push(b); });
        frame(parts); return;
      }
      if (!near()) parts.push(el("p", null, L(`${pname()} 골목 2층 만화카페. 11~23시.`, `A second-floor comic cafe in ${pname()}. 11:00-23:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("11시에 문을 열어요.", "Opens at 11:00.")));
      else if (S.day === d()) parts.push(el("p", null, L("오늘은 두 시간 다 썼어요. 눈이 침침하다.", "You've used your two hours today. Your eyes are tired.")));
      else {
        parts.push(el("p", null, L(`신발 벗고 들어가는 다락 자리. 두 시간 ${FEE}원, 여덟 권쯤 읽힌다.`, `Shoes off, loft seats. ₩${FEE} for two hours, about eight volumes.`)));
        const fr = el("div"); fr.append(el("span", "sub", L("같이: ", "With: ")));
        [null, ...friends().slice(0, 6)].forEach(id => { const b = btn((pickMate === id ? "● " : "") + (id ? nm(id) : L("혼자", "Alone")), () => { pickMate = id; open(); }); b.dataset.mate = id || ""; fr.append(b); });
        parts.push(fr);
        const rb = btn((pickRamen ? "● " : "○ ") + L("🍜 라면 시키기 (+4000원, 세 권 덜 읽음)", "🍜 Order ramen (+₩4,000, three fewer volumes)"), () => { pickRamen = !pickRamen; open(); }); rb.id = "comiccafe-ramen"; parts.push(rb);
        SERIES.forEach(s => { const left = s[4] - (S.read[s[0]] || 0); const b = btn(`${s[1]} ${P(s[2])} (${P(s[3])}, ${left > 0 ? L(`${left}권 남음`, `${left} vols left`) : L("완독", "Finished")})`, () => { const r = go(s[0], pickMate, pickRamen); if (!r) return open(L("지갑이 모자라다.", "Not enough money.")); if (r.vols != null && !S.cur) return open(L(`${P(s[2])} ${r.vols}권을 읽었다.`, `You read ${r.vols} volumes of ${P(s[2])}.`) + (r.finished ? L(" 완결!", " Finished!") : "")); open(); }); b.dataset.series = s[0]; b.disabled = left <= 0; parts.push(b); });
      }
      parts.push(shelf());
      frame(parts);
    }
    K.comicCafe = { open, go, talk, SERIES, get state() { return S; } };
  });
})();
