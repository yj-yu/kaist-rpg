/* campus-briquette.js: 🧱 대동 산동네 연탄 나눔. 대전역 시장 쪽(station-market) 300m, 12~2월 토요일 9~13시, 한 주 한 번.
   - 트럭에서 골목 위 집까지 사람 줄로 연탄을 건넨다. 구간 다섯(평지, 계단, 굽은 길, 가파른 계단, 문턱).
   - 줄에 설 사람 다섯: 나, 같이 간 친구(없으면 동네 청년), 봉사자 셋. 사람마다 힘과 구간 버릇(곱하기)이 있다.
   - 내가 자리를 정한다. 구간 속도 = 힘 x 버릇 / 가파름. 줄 전체 속도는 가장 느린 구간이 정한다(rate 순수 함수).
   - 친구가 내 바로 옆이면 수다로 둘 다 1.1배. 연탄 300장을 트럭이 다음 동네로 떠나기 전(50분, 분당 6장)에 올리면 성공.
   - 봉사 시간 3시간(못 다 올리면 2시간)이 K.volunteer.addHours로 쌓인다. 성공하면 집주인 할머니가 믹스커피를 타 주신다. 친구와 가면 우정 +2(성공) 또는 +1(why briquette).
   이벤트 briquette {rate, ok, friend, first}
   API: KRPG.briquette = {open(), start(friend), place(order), cur(), rate, SEGS, PEOPLE, state}  저장 "kaist.briquette.v1"  끄기 ?briquette=0, 시험 ?briquetteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]briquette=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.briquette.v1", ANY = /[?&]briquetteany=1\b/.test(location.search), PLACE = "station-market", NEED = 300, MIN = 50;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 구간: [이름, 종류, 가파름]  종류 0 평지, 1 계단, 2 굽은 길
  const SEGS = [[["트럭 옆 평지", "Flat by the truck"], 0, 1], [["돌계단", "Stone steps"], 1, 1.6], [["좁게 굽은 골목", "Narrow bend"], 2, 1.3], [["가파른 계단", "Steep stairs"], 1, 2.2], [["부엌 문턱", "Kitchen threshold"], 2, 1.2]];
  // 사람: [이모지, 이름, 힘, [평지, 계단, 굽은 길 버릇], 한 줄]
  const PEOPLE = {
    me: ["🙋", ["나", "Me"], 10, [1, 1, 1], ["무난하다.", "Steady all round."]],
    pal: ["🧑", ["동네 청년", "Local young person"], 11, [1, 1, 0.9], ["힘은 좋은데 굽은 데서 자꾸 부딪힌다.", "Strong, but keeps bumping into corners."]],
    gran: ["👵", ["봉사 30년 할머니", "Grandma, 30 years volunteering"], 8, [0.9, 0.7, 1.5], ["계단은 버겁지만 좁은 데선 손이 제일 빠르다.", "Stairs are tough, but in tight spots these hands are fastest."]],
    teen: ["🧒", ["고등학생 봉사자", "High school volunteer"], 12, [0.7, 1.2, 1], ["계단에선 펄펄 나는데 평지에선 장난친다.", "Flies up stairs, fools around on flat ground."]],
    boss: ["👨‍🍳", ["국밥집 사장님", "Soup shop owner"], 14, [1.2, 0.8, 0.8], ["팔 힘은 최고인데 무릎이 안 좋다.", "Strongest arms, bad knees."]]
  };
  const fstr = id => 9 + mix("bq" + id) % 4;
  const ftrait = id => [[1, 1.2, 0.8], [1.1, 0.9, 1.1], [0.9, 1, 1.2]][mix("bqt" + id) % 3];
  // order: 구간마다 사람 키 다섯. who: 키 → [힘, 버릇]. 친구 키 "f"가 "me" 바로 옆이면 둘 다 1.1배
  const rate = (order, who) => {
    const near = order.findIndex(k => k === "me"), fi = order.indexOf("f"), buddy = fi >= 0 && Math.abs(fi - near) === 1;
    return Math.min(...order.map((k, i) => { const w = who[k], s = SEGS[i]; return w[0] * w[1][s[1]] * (buddy && (k === "me" || k === "f") ? 1.1 : 1) / s[2]; }));
  };
  let S = { week: -1, n: 0, ok: 0, best: 0, total: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10, cal = () => K.clock?.calendar || {}, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isSeason = () => ANY || [12, 1, 2].includes(cal().month);
    const isTime = () => ANY || (isSeason() && cal().weekday === 6 && h() >= 9 && h() < 13);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function crew(c) {
      const w = { me: [PEOPLE.me[2], PEOPLE.me[3]], gran: [PEOPLE.gran[2], PEOPLE.gran[3]], teen: [PEOPLE.teen[2], PEOPLE.teen[3]], boss: [PEOPLE.boss[2], PEOPLE.boss[3]] };
      w.f = c.friend ? [fstr(c.friend), ftrait(c.friend)] : [PEOPLE.pal[2], PEOPLE.pal[3]];
      return w;
    }
    function start(friend) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { friend, order: ["teen", "gran", "boss", "me", "f"] }; S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function place(order) {
      const c = S.cur; if (!c) return null;
      if (!Array.isArray(order) || order.length !== 5 || new Set(order).size !== 5 || !order.every(k => ["me", "f", "gran", "teen", "boss"].includes(k))) return null;
      const r = rate(order, crew(c)), mins = Math.ceil(NEED / r), ok = mins <= MIN;
      S.cur = null; S.n++; if (ok) S.ok++; S.best = Math.max(S.best, Math.round(r * 10) / 10);
      const done = ok ? NEED : Math.floor(r * MIN); S.total += done;
      S.last = { day: d(), rate: Math.round(r * 10) / 10, ok, done, mins, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, ok ? 2 : 1, "briquette");
      K.clock?.advance?.(Math.min(mins, MIN) + 40);
      K.rpg?.addXP?.(40 + (ok ? 60 : 0), L("연탄 나눔", "Briquette delivery"));
      K.life?.add?.("energy", -15);
      K.volunteer?.addHours?.(ok ? 3 : 2, "briquette");
      K.emit("briquette", { rate: S.last.rate, ok, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "briquette"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧱 대동 연탄 나눔", "🧱 Daedong briquette delivery")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const line = b => { b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
    const KIND = [["평지", "flat"], ["계단", "stairs"], ["굽은 길", "bends"]];
    function who(c, k) {
      if (k === "f") return c.friend ? ["🧑‍🤝‍🧑", [nm(c.friend), nm(c.friend)], fstr(c.friend), ftrait(c.friend), ftrait(c.friend)[1] > 1 ? ["계단 오르기를 좋아한다고 했다.", "Said they love climbing stairs."] : ftrait(c.friend)[2] > 1 ? ["좁은 데서 몸이 날래다.", "Nimble in tight spots."] : ["평지에선 누구보다 빠르다.", "Fastest of anyone on flat ground."]] : PEOPLE.pal;
      return PEOPLE[k];
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        parts.push(el("p", "sub", L(`연탄 ${NEED}장, 트럭이 떠나기 전 ${MIN}분 안에. 가장 느린 구간이 줄 전체 속도를 정해요. 두 사람을 차례로 눌러 자리를 바꾸세요.`, `${NEED} briquettes in ${MIN} min, before the truck leaves. The slowest segment sets the pace. Tap two people to swap.`)));
        const w = crew(c), r = rate(c.order, w);
        c.order.forEach((k, i) => {
          const p = who(c, k), s = SEGS[i], one = w[k][0] * w[k][1][s[1]] / s[2];
          const b = line(btn(`${sel === i ? "👉 " : ""}${i + 1}. ${P(s[0])} (${P(KIND[s[1]])}): ${p[0]} ${P(p[1])}  ` + L(`분당 ${one.toFixed(1)}장`, `${one.toFixed(1)}/min`), () => { if (sel == null) sel = i; else { const t = c.order[sel]; c.order[sel] = c.order[i]; c.order[i] = t; sel = null; save(); } open(); }));
          b.dataset.slot = i; parts.push(b);
        });
        parts.push(el("p", "sub", L("사람 버릇", "Who's who")));
        ["me", "f", "gran", "teen", "boss"].forEach(k => { const p = who(c, k); parts.push(el("p", "letter", `${p[0]} ${P(p[1])}: ${P(p[4])}`)); });
        parts.push(el("p", null, L(`지금 줄 속도: 분당 ${r.toFixed(1)}장, ${Math.ceil(NEED / r)}분 걸림`, `Current pace: ${r.toFixed(1)}/min, ${Math.ceil(NEED / r)} min`) + (c.friend ? L(" (친구가 내 옆이면 수다로 1.1배)", " (friend next to you: chatting gives 1.1x)") : "")));
        const go = btn(L("🧱 시작!", "🧱 Start!"), () => { const z = place(c.order.slice()); note = z.ok ? L(`${z.mins}분 만에 ${NEED}장을 다 올렸다. 할머니가 믹스커피를 타 주신다. 손이 새카맣다.`, `All ${NEED} up in ${z.mins} min. Grandma makes everyone instant coffee. Your hands are black.`) : L(`트럭이 떠날 때까지 ${z.done}장. 나머지는 오후 팀이 이어 받았다.`, `${z.done} before the truck left. The afternoon crew takes the rest.`); open(); }); go.dataset.go = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`연탄 나눔 ${S.n}번, 올린 연탄 ${S.total}장`, `${S.n} days, ${S.total} briquettes delivered`)));
      if (!isSeason()) { parts.push(el("p", null, L("12~2월 토요일 오전, 대동 산동네 골목 위 집들에 연탄을 사람 줄로 올려요.", "Saturday mornings, Dec-Feb: pass briquettes hand to hand up the alleys of Daedong hill."))); return frame(parts); }
      if (S.week === wk() && !ANY) { parts.push(el("p", null, L("이번 주 연탄은 올렸어요. 어깨가 아직 뻐근하다.", "You did this week's delivery. Your shoulders still ache."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("토요일 9~13시에 모여요.", "Meet Saturdays 9:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 시장 쪽 대동 산동네로 가요. 버려도 되는 옷으로.", "Head to Daedong hill by the station market. Wear clothes you don't mind ruining."))); return frame(parts); }
      const fs = friends(); let mate = null;
      if (fs.length) { parts.push(el("p", "sub", L("같이 갈 친구", "Bring a friend"))); const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn(nm(id), () => { start(id); open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧤 혼자 가서 줄 서기", "🧤 Go and join the line"), () => { start(mate); open(); }); go.dataset.solo = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧱", color: "#8a8a8a", t: L("연탄 줄 자리 정하기", "Arrange the briquette line"), m: L("가장 느린 구간을 살피기", "Watch the slowest segment"), go: open, urgent: true };
      if (ANY || !isSeason() || cal().weekday !== 6 || S.week === wk() || h() >= 13) return null;
      return { ic: "🧱", color: "#8a8a8a", t: L("대동 연탄 나눔", "Daedong briquette delivery"), m: L("토 9~13시", "Sat 9:00-13:00"), go: open, urgent: h() >= 8 };
    });
    K.briquette = { open, start, place, cur, rate, crew: () => S.cur ? crew(S.cur) : null, SEGS, PEOPLE, get state() { return S; } };
  });
})();
