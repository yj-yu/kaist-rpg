/* campus-samul.js: 🪘 보문산 아래 동네 문화센터 사물놀이 교실. 중구 남쪽 동네(junggu-south) 정류장 300m 안, 수요일 19~21시, 주마다 한 번.
   - 선생님이 꽹과리, 징, 장구, 북으로 장단 한 마디를 쳐 준다(창에 차례로 보인다). "외웠어요"를 누르면 가려지고, 같은 순서로 친다.
   - 첫 마디 세 박에서 시작해 맞힐 때마다 한 박씩 길어진다(최대 열 박). 틀려도 한 번은 "다시 한 번"(같은 마디를 다시 보여 줌), 두 번째로 틀리면 끝.
   - 점수는 끝까지 친 가장 긴 마디. 여덟 박 넘으면 별. 친구(우정 1단계)와 오면 친구가 징을 맡아(징 차례는 저절로 맞음) 같이 친다. 우정 +2, 별이면 +3(why samul).
   - phrase(seed, n) 순수 함수. 앞 마디를 이어 늘리지 않고 마디마다 새로 짠다(외우기 연습).
   이벤트 samul {best, star, friend, first}
   API: KRPG.samul = {open(), start(friend), hide(), hit(k), cur(), phrase, INST, state}  저장 "kaist.samul.v1"  끄기 ?samul=0, 시험 ?samulany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]samul=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.samul.v1", ANY = /[?&]samulany=1\b/.test(location.search), PLACE = "junggu-south", FIRST = 3, MAX = 10;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const INST = [["kkwaenggwari", "🔔", ["꽹과리", "Kkwaenggwari"], "갱"], ["jing", "🌕", ["징", "Jing"], "징"], ["janggu", "🪘", ["장구", "Janggu"], "덩"], ["buk", "🥁", ["북", "Buk"], "둥"]];
  const phrase = (seed, n) => { let v = mix("sm" + seed + ":" + n); return Array.from({ length: n }, () => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % 4; }); };
  let S = { week: null, n: 0, stars: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("중구 남쪽", "South Jung-gu");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    // 친구가 징을 맡으면 징 차례는 건너뛴다
    const skipJing = c => { while (c.friend && c.pos < c.seq.length && c.seq[c.pos] === 1) c.pos++; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), len: FIRST, seq: phrase(wk(), FIRST), pos: 0, show: true, lives: 1, best: 0, friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hide() { const c = S.cur; if (!c || !c.show) return null; c.show = false; c.pos = 0; skipJing(c); if (c.pos >= c.seq.length) return done(c); save(); return c; }
    function hit(k) {
      const c = S.cur; if (!c || c.show || !(k >= 0 && k < 4)) return null;
      if (c.seq[c.pos] !== k) {
        if (c.lives > 0) { c.lives--; c.show = true; c.pos = 0; save(); return { ok: false, again: true }; }
        return { ok: false, end: finish() };
      }
      c.pos++; skipJing(c);
      if (c.pos < c.seq.length) { save(); return { ok: true }; }
      return done(c);
    }
    // 마디 끝까지 침: 다음 마디로, 열 박이면 끝
    function done(c) {
      c.best = c.len; K.clock?.advance?.(5);
      if (c.len >= MAX) return { ok: true, done: true, end: finish() };
      c.len++; c.seq = phrase(c.seed, c.len); c.pos = 0; c.show = true; save();
      return { ok: true, next: c.len };
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const star = c.best >= 8; S.n++; if (star) S.stars++; S.best = Math.max(S.best, c.best);
      S.last = { day: d(), best: c.best, star, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "samul");
      K.rpg?.addXP?.(20 + c.best * 6 + (star ? 15 : 0), L("사물놀이 교실", "Samul nori class"));
      K.life?.add?.("fun", 4);
      K.emit("samul", { best: c.best, star, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "samul"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪘 사물놀이 교실", "🪘 Samul nori class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`${c.len}박 마디. 끝까지 친 가장 긴 마디 ${c.best}박. 다시 듣기 ${c.lives}번 남음.`, `A ${c.len}-beat phrase. Longest so far: ${c.best}. ${c.lives} replay left.`)));
        if (c.friend && c.len === FIRST && c.show) parts.push(el("p", "letter", L(`${nm(c.friend)}: "징은 내가 칠게. 너는 나머지 셋만 따라와."`, `${nm(c.friend)}: "I've got the jing. You follow the other three."`)));
        if (c.show) {
          const p = el("p", null, c.seq.map(k => INST[k][1] + INST[k][3]).join(" ")); p.style.fontSize = "20px"; p.dataset.seq = c.seq.join(""); parts.push(p);
          const go = btn(L("🙈 외웠어요", "🙈 Got it"), () => { hide(); open(); }); go.dataset.hide = "1"; parts.push(go);
        } else {
          parts.push(el("p", null, "🎶 " + c.seq.map((k, i) => i < c.pos ? INST[k][1] : "▫️").join(" ")));
          const r = el("div", "row");
          INST.forEach(([id, ic, n], k) => {
            const b = btn(`${ic} ${L(n[0], n[1])}`, () => {
              const z = hit(k);
              if (z?.again) note = L("선생님이 웃으며 한 번 더 쳐 준다. \"천천히, 입으로 따라 해 봐요.\"", "The teacher smiles and plays it once more. \"Slowly. Say it along.\"");
              else if (z?.end) note = L(`장단이 엇갈렸다. 오늘은 ${z.end.best}박까지${z.end.star ? ", 별 하나! 선생님이 꽹과리를 들어 보인다." : "."}`, `The rhythm slipped. You made it to ${z.end.best} beats${z.end.star ? ", plus a star! The teacher raises the kkwaenggwari." : "."}`);
              else if (z?.next) note = L(`덩실! 다음은 ${z.next}박.`, `Nice! Next, ${z.next} beats.`);
              open();
            });
            b.dataset.inst = k; if (c.friend && k === 1) b.disabled = true; r.append(b);
          });
          parts.push(r);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`나간 날 ${S.n}번, 가장 긴 마디 ${S.best}박, 별 ${S.stars}개`, `${S.n} classes, longest ${S.best} beats, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`수요일 19~21시, ${pname()} 동네 문화센터에서 사물놀이 교실이 열려요.`, `Wednesdays 19:00-21:00, there's a samul nori class at the community center in ${pname()}.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 다녀왔어요. 손바닥이 아직 얼얼하다.", "You went this week. Your palms still tingle."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교실은 19~21시.", "Class runs 19:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 동네 문화센터로 가요. 버스로 갈 수 있어요.`, `Head to the community center near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("선생님: \"꽹과리는 번개, 징은 바람, 장구는 비, 북은 구름이에요. 들은 대로만 치면 돼요.\"", "The teacher: \"Kkwaenggwari is lightning, jing is wind, janggu is rain, buk is clouds. Just play what you hear.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪘 채 잡기", "🪘 Pick up the sticks"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪘", color: "#fca5a5", t: L("사물놀이 장단 치는 중", "Playing samul nori"), m: L(`${S.cur.len}박 마디`, `${S.cur.len}-beat phrase`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🪘", color: "#fca5a5", t: L("사물놀이 교실", "Samul nori class"), m: L(`수 19~21시, ${pname()}`, `Wed 19:00-21:00, ${pname()}`), go: open, later: h() < 16 };
    });
    K.samul = { open, start, hide, hit, cur, phrase, INST, get state() { return S; } };
  });
})();
