/* campus-inknote.js: 🖋️ 냉장고 쪽지 주인 찾기. 수요일 13~17시, 생명화학공학과동(W1-3) 건물 카드에서 주마다 한 번.
   - 연구실 냉장고에 이름 없는 고맙다는 쪽지가 붙는다. 쪽지 잉크 한 점과 용의자 넷의 펜을 종이 크로마토그래피로 나란히 펼쳐 누가 썼는지 맞힌다.
   - 전개액은 물, 에탄올, 반반 셋. 잉크 색소 여섯은 전개액마다 올라가는 높이(Rf)가 다르고, 같은 높이에 겹친 띠는 거무스름하게 뭉쳐 무엇이 섞였는지 안 보인다.
   - 쪽지 잉크는 두 번 펼칠 만큼만 있다. 쪽지 셋: 하나는 물로 바로, 하나는 물로는 안 되고 다른 전개액 하나로, 하나는 두 번을 엮어야 풀리게 만든다(makeCase 순수).
   - 친구(우정 1단계)와 오면 친구가 잉크를 아껴 찍어 쪽지마다 한 번 더 펼칠 수 있다(why inknote, 우정 +2, 셋 다 맞히면 +3).
   이벤트 inkNote {right, friend, first}
   API: KRPG.inkNote = {open(), start(friend), run(sv), answer(i), cur(), sig, bands, makeCase, DYES, state}  저장 "kaist.inknote.v1"  끄기 ?inknote=0, 시험 ?inknoteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]inknote=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.inknote.v1", ANY = /[?&]inknoteany=1\b/.test(location.search), CODE = "W1-3", RUNS = 2;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DYES = [
    { id: "A", c: "#22d3ee", rf: { w: .8, e: .7, m: .3 } },
    { id: "B", c: "#3b82f6", rf: { w: .5, e: .7, m: .3 } },
    { id: "C", c: "#a855f7", rf: { w: .2, e: .7, m: .6 } },
    { id: "D", c: "#ef4444", rf: { w: .5, e: .4, m: .6 } },
    { id: "E", c: "#facc15", rf: { w: .8, e: .4, m: .9 } },
    { id: "F", c: "#f472b6", rf: { w: .8, e: .1, m: .6 } }
  ];
  const SV = { w: ["물", "Water"], e: ["에탄올", "Ethanol"], m: ["물 반 에탄올 반", "Half water, half ethanol"] }, SVK = Object.keys(SV);
  const BLOT = "#57534e";
  const PEOPLE = [["지수", "Jisu"], ["현우", "Hyunwoo"], ["소연", "Soyeon"], ["태오", "Taeo"], ["다인", "Dain"], ["준서", "Junseo"], ["유나", "Yuna"], ["민호", "Minho"]];
  const NOTES = [
    ["실험 망친 날 시약 대신 채워 줘서 고마워요.", "Thanks for refilling my reagents the day my experiment fell apart."],
    ["새벽에 원심분리기 기다려 줘서 고마워요. 덕분에 잤어요.", "Thanks for waiting on the centrifuge at dawn. I got to sleep because of you."],
    ["발표 연습 들어 줘서 고마워요. 질문 하나 덕분에 살았어요.", "Thanks for listening to my practice talk. Your one question saved me."],
    ["냉장고 정리해 준 사람, 덕분에 제 샘플 찾았어요.", "To whoever cleaned the fridge: I found my samples thanks to you."],
    ["우산 빌려줘서 고마워요. 내일 돌려 놓을게요.", "Thanks for the umbrella. I'll bring it back tomorrow."],
    ["제 피펫 팁 상자 채워 둔 분, 커피 한 잔 빚졌어요.", "Whoever refilled my pipette tip box, I owe you a coffee."]
  ];
  // 펜 = 색소 비트 묶음(둘이나 셋)
  const PENS = []; for (let m = 1; m < 64; m++) { let c = 0; for (let i = 0; i < 6; i++) if (m >> i & 1) c++; if (c === 2 || c === 3) PENS.push(m); }
  function groups(pen, sv) {
    const g = {}; DYES.forEach((d, i) => { if (pen >> i & 1) (g[d.rf[sv]] = g[d.rf[sv]] || []).push(d.id); });
    return Object.keys(g).map(Number).sort((a, b) => a - b).map(rf => [rf, g[rf].length > 1 ? "X" : g[rf][0]]);
  }
  const sig = (pen, sv) => groups(pen, sv).map(x => x[0] + x[1]).join(",");
  const bands = (pen, sv) => groups(pen, sv).map(([rf, id]) => ({ rf, c: id === "X" ? BLOT : DYES.find(d => d.id === id).c, blot: id === "X" }));
  const left = (pens, ans, svs) => pens.map((p, i) => i).filter(i => svs.every(sv => sig(pens[i], sv) === sig(pens[ans], sv)));
  // need: "w" 물 한 번에, "x" 물로는 안 되고 다른 하나로, "2" 두 번 엮어야
  function makeCase(seed, need) {
    let v = mix("ink" + seed + need); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 4000; t++) {
      const a = PENS[R(PENS.length)], near = PENS.filter(p => p !== a && SVK.some(sv => sig(p, sv) === sig(a, sv)));
      if (near.length < 2) continue;
      const pens = [a]; let g = 0; while (pens.length < 4 && g++ < 50) { const p = R(5) ? near[R(near.length)] : PENS[R(PENS.length)]; if (!pens.includes(p)) pens.push(p); }
      if (pens.length < 4) continue;
      const ans = R(4); [pens[0], pens[ans]] = [pens[ans], pens[0]];
      const one = sv => left(pens, ans, [sv]).length === 1;
      const pairOk = SVK.some((a, i) => SVK.slice(i + 1).some(b => left(pens, ans, [a, b]).length === 1));
      const ok = need === "w" ? one("w") && !one("e") && !one("m")
        : need === "x" ? !one("w") && (one("e") || one("m"))
        : !SVK.some(one) && pairOk;
      if (!ok) continue;
      const who = []; while (who.length < 4) { const k = R(PEOPLE.length); if (!who.includes(k)) who.push(k); }
      return { pens, ans, who, note: R(NOTES.length) };
    }
    return null;
  }
  let S = { week: null, n: 0, right: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = wk(), cases = ["w", "x", "2"].map((n, i) => makeCase(seed + ":" + i, n));
      if (cases.some(c => !c)) return null;
      S.cur = { seed, cases, i: 0, runs: [], right: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const cap = () => RUNS + (S.cur?.friend ? 1 : 0);
    function run(sv) {
      const c = S.cur; if (!c || !SV[sv] || c.runs.length >= cap()) return null;
      c.runs.push(sv); K.clock?.advance?.(15); save(); return c.runs.length;
    }
    function answer(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < 4)) return null;
      const z = c.cases[c.i], ok = i === z.ans; if (ok) c.right++;
      const res = { ok, ans: z.ans, who: z.who[z.ans] };
      c.i++; c.runs = [];
      if (c.i >= 3) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.right += c.right;
      S.last = { day: d(), right: c.right, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.right === 3 ? 3 : 2, "inknote");
      K.rpg?.addXP?.(20 + c.right * 15, L("냉장고 쪽지 주인 찾기", "Fridge note detective"));
      K.emit("inkNote", { right: c.right, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "inknote"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖋️ 냉장고 쪽지 주인 찾기", "🖋️ Who wrote the fridge note?")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function strip(z, sv) {
      const box = el("div"); box.style.cssText = "display:flex;gap:6px;align-items:flex-end;margin:6px 0;flex-wrap:wrap"; box.dataset.sv = sv;
      const tag = el("div", "sub", T(SV[sv])); tag.style.cssText = "width:100%;margin:0";
      box.append(tag);
      const lanes = [[L("쪽지", "Note"), z.pens[z.ans]], ...z.who.map((k, i) => [T(PEOPLE[k]), z.pens[i]])];
      lanes.forEach(([label, pen], li) => {
        const col = el("div"); col.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px";
        const paper = el("div"); paper.style.cssText = "position:relative;width:34px;height:110px;background:#f5f5f4;border-radius:3px" + (li === 0 ? ";outline:2px solid #fbbf24" : "");
        bands(pen, sv).forEach(b => { const s = el("div"); s.style.cssText = `position:absolute;left:5px;width:24px;height:${b.blot ? 9 : 6}px;border-radius:4px;background:${b.c};bottom:${6 + b.rf * 96}px`; s.dataset.rf = b.rf; if (b.blot) s.dataset.blot = "1"; paper.append(s); });
        const base = el("div"); base.style.cssText = "position:absolute;left:0;right:0;bottom:4px;height:1px;background:#a8a29e"; paper.append(base);
        col.append(paper, el("small", null, label)); box.append(col);
      });
      return box;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = c.cases[c.i];
        parts.push(el("p", "sub", L(`쪽지 ${c.i + 1}/3, 펼치기 ${c.runs.length}/${cap()}`, `Note ${c.i + 1}/3, runs ${c.runs.length}/${cap()}`)));
        parts.push(el("p", "letter", "\"" + T(NOTES[z.note]) + "\""));
        c.runs.forEach(sv => parts.push(strip(z, sv)));
        if (!c.runs.length) parts.push(el("p", null, L("쪽지 귀퉁이 잉크를 조금 떼어 크로마토그래피 종이에 찍고, 용의자 넷의 펜도 옆에 나란히 찍었다. 전개액을 골라 보자. 같은 높이에 겹친 띠는 거무스름하게 뭉쳐 보인다.", "You dab a bit of ink from the note's corner onto chromatography paper, with the four suspects' pens beside it. Pick a solvent. Bands at the same height merge into a dark smudge.")));
        if (c.runs.length < cap()) {
          const r = el("div", "row");
          SVK.forEach(sv => { const b = btn("🧪 " + T(SV[sv]), () => { if (run(sv)) open(); }); b.dataset.sv = sv; r.append(b); });
          parts.push(r);
        }
        if (c.friend && c.runs.length === RUNS) parts.push(el("p", "letter", L(`${nm(c.friend)}: "잉크 조금 남겨 뒀어. 한 번 더 할 수 있어."`, `${nm(c.friend)}: "I saved a little ink. We can run it once more."`)));
        parts.push(el("p", "sub", L("누가 썼을까?", "Who wrote it?")));
        const ar = el("div", "row");
        z.who.forEach((k, i) => { const b = btn(T(PEOPLE[k]), () => {
          const res = answer(i); if (!res) return;
          const w = T(PEOPLE[res.who]);
          note = res.ok ? L(`맞았다. ${w} 님이 쑥스러워하며 웃었다. 쪽지 받은 사람이 귤 하나를 건넸다.`, `Right. ${w} laughed, a little embarrassed. The note's recipient handed over a tangerine.`)
            : L(`아니었다. 범인은 ${w} 님. "들킬 줄 알았으면 연필로 쓸걸."`, `Not quite. It was ${w}. "Should have used a pencil."`);
          if (res.end) note += " " + L(`오늘 쪽지 ${res.end.right}장의 주인을 찾았다. 냉장고 문에 답장 쪽지가 세 장 더 붙었다.`, `You matched ${res.end.right} notes today. Three reply notes went up on the fridge door.`);
          open();
        }); b.dataset.ans = i; ar.append(b); });
        parts.push(ar);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 찾은 쪽지 주인 ${S.right}명`, `${S.n} weeks, ${S.right} note writers found`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 13~17시, 생명화학공학과동 연구실 냉장고에 이름 없는 쪽지가 붙어요.", "Wednesdays 13:00-17:00, unsigned notes turn up on a lab fridge in the Chemical and Biomolecular Engineering building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 쪽지는 다 풀었어요. 냉장고 문이 답장으로 빼곡하다.", "This week's notes are solved. The fridge door is covered in replies."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("연구실은 13~17시에 들를 수 있어요.", "The lab is open to visitors 13:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("대학원생: \"이번 주에도 고맙다는 쪽지가 셋이나 붙었는데 이름이 없어. 답장을 하고 싶은데, 잉크로 누군지 좀 찾아 줄래?\"", "Grad student: \"Three thank-you notes on the fridge again, no names. I want to write back. Can you figure out who from the ink?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔍 쪽지 받기", "🔍 Take the notes"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#inknote-card")?.remove();
      const box = el("div", "fact"); box.id = "inknote-card";
      const b = btn(L("🖋️ 냉장고 쪽지 주인 찾기", "🖋️ Fridge note detective"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🖋️", color: "#fbbf24", t: L("쪽지 주인 찾는 중", "Finding the note writers"), m: L(`쪽지 ${S.cur.i + 1}/3`, `Note ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🖋️", color: "#fbbf24", t: L("냉장고 쪽지 주인 찾기", "Fridge note detective"), m: L("수 13~17시, W1-3", "Wed 13:00-17:00, W1-3"), go: open, later: h() < 11 };
    });
    K.inkNote = { open, start, run, answer, cur, sig, bands, makeCase, left, DYES, get state() { return S; } };
  });
})();
