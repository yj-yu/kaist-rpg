/* campus-festmc.js: 🎤 축제 장기자랑 사회 보기. 5월 21일과 10월 8일 19~21시, 대강당(E15) 150m. 날마다 한 번.
   - 무대에 오르는 팀 다섯(여덟 팀 가운데 날마다 다름, 친구가 있으면 한 팀은 친구). 팀마다 성격이 있다: 수줍음, 신남, 웃김, 차분.
   - 팀마다 소개 말투를 고른다: 따뜻하게, 분위기 띄우기, 농담. 맞는 말투면 객석 열기 +15, 어긋나면 -5. 팀 무대가 끝나면 그 팀 성격만큼 열기가 또 바뀐다.
   - 한 번은 사고가 난다(마이크 삑, 다음 팀 늦음). 그때 열기에 맞게 메우기: 열기 40 아래면 객석 퀴즈, 70 이상이면 파도타기, 그 사이면 내 이야기. 맞으면 +10, 아니면 -10.
   - 열기 50에서 시작, 0~100. 끝 열기 80 이상이면 전설의 사회. 친구 팀을 맞는 말투로 소개하면 우정 +2(why festmc).
   - fit(type, tone), fill(energy, k)은 순수 함수.
   이벤트 festMC {energy, hits, friend, first}
   API: KRPG.festMC = {open(), start(), intro(k), filler(k), cur(), fit, fill, ACTS, state}  저장 "kaist.festmc.v1"  끄기 ?festmc=0, 시험 ?festmcany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]festmc=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.festmc.v1", ANY = /[?&]festmcany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 성격 → 맞는 말투 번호, 무대 뒤 열기 변화
  const TYPES = { shy: [0, 5], hype: [1, 10], funny: [2, 8], calm: [0, -5] };
  const TONES = [["🤗 따뜻하게", "🤗 Warmly"], ["🔥 분위기 띄우기", "🔥 Hype it up"], ["😜 농담으로", "😜 With a joke"]];
  const ACTS = [
    ["🎸", ["새내기 통기타 독창", "Freshman acoustic solo"], "shy", ["무대 뒤에서 손을 덜덜 떨고 있다.", "Hands trembling backstage."]],
    ["🥁", ["학과 밴드", "Department band"], "hype", ["드럼 스틱을 벌써 돌리고 있다.", "Already twirling drumsticks."]],
    ["🎩", ["어설픈 마술", "A clumsy magic act"], "funny", ["소매에서 카드가 한 장 삐져나와 있다.", "A card is poking out of a sleeve."]],
    ["💃", ["춤 동아리", "Dance club"], "hype", ["무대 옆에서 몸을 풀며 소리를 지른다.", "Warming up and whooping at the side of the stage."]],
    ["📜", ["자작시 낭독", "Reading an original poem"], "calm", ["종이를 접었다 폈다 한다.", "Folding and unfolding a sheet of paper."]],
    ["🎭", ["기숙사 콩트", "Dorm comedy skit"], "funny", ["가발이 자꾸 벗겨진다.", "The wig keeps slipping off."]],
    ["🤖", ["로봇 춤 시연", "Robot dance demo"], "funny", ["로봇이 무대 뒤에서 혼자 인사를 하고 있다.", "The robot is bowing to nobody backstage."]],
    ["🎻", ["현악 사중주", "String quartet"], "calm", ["조율 소리가 조용히 들린다.", "Quiet tuning drifts from backstage."]]
  ];
  const FILL = [["❓ 객석 퀴즈", "❓ Audience quiz"], ["🌊 파도타기", "🌊 Do the wave"], ["💬 내 이야기", "💬 A personal story"]];
  const MISHAP = [["마이크가 삐익 울리고 꺼졌다. 다음 팀 무대를 다시 꾸민다.", "The mic squeals and dies. The next act needs a new setup."], ["다음 팀이 아직 안 왔다. 버스를 놓쳤다고 한다.", "The next act isn't here yet. They missed the bus."]];
  const fit = (type, tone) => TYPES[type][0] === tone;
  const fill = (e, k) => (e < 40 ? 0 : e >= 70 ? 1 : 2) === k;
  const clamp = v => Math.max(0, Math.min(100, v));
  let S = { key: null, n: 0, best: 0, legend: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || ((cal().month === 5 && cal().date === 21) || (cal().month === 10 && cal().date === 8));
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 21);
    const key = () => ANY ? "any" + d() : `${cal().year}-${cal().month}`;
    const near = () => { if (ANY) return true; const p = K.player?.pos, B = (K.buildings || []).find(B => B.b?.d === "E15"); return !!p && !!B && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 150; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start() {
      if (S.cur || S.key === key() || !near() || !isTime()) return null;
      const seed = "mc" + key(), order = ACTS.map((_, i) => i).sort((a, b) => mix(seed + a * 31) - mix(seed + b * 31)).slice(0, 5);
      const fs = friends(), friend = fs.length ? fs[mix(seed + "f") % fs.length] : null, fslot = friend ? mix(seed + "s") % 5 : -1;
      S.cur = { order, friend, fslot, i: 0, e: 50, hits: 0, mishap: 1 + mix(seed + "m") % 3, mk: mix(seed + "k") % 2, phase: "intro", fhit: false };
      S.key = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function intro(k) {
      const c = S.cur; if (!c || c.phase !== "intro" || !TONES[k]) return null;
      const a = ACTS[c.order[c.i]], ok = fit(a[2], k);
      c.e = clamp(c.e + (ok ? 15 : -5)); if (ok) c.hits++; if (ok && c.i === c.fslot) c.fhit = true;
      c.e = clamp(c.e + TYPES[a[2]][1]); c.i++;
      if (c.i >= 5) { save(); return { ok, done: end() }; }
      c.phase = c.i === c.mishap ? "fill" : "intro"; save();
      return { ok, e: c.e };
    }
    function filler(k) {
      const c = S.cur; if (!c || c.phase !== "fill" || !FILL[k]) return null;
      const ok = fill(c.e, k); c.e = clamp(c.e + (ok ? 10 : -10)); if (ok) c.hits++; c.phase = "intro"; save();
      return { ok, e: c.e };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const legend = c.e >= 80; if (legend) S.legend++;
      S.best = Math.max(S.best, c.e); S.last = { day: d(), energy: c.e, hits: c.hits, friend: c.friend, fhit: c.fhit }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.fhit ? 3 : 1, "festmc");
      K.clock?.advance?.(110);
      K.rpg?.addXP?.(40 + c.hits * 12 + (legend ? 80 : 0), L("축제 사회", "Festival MC"));
      K.life?.add?.("fun", 15);
      K.emit("festMC", { energy: c.e, hits: c.hits, friend: c.friend, first: S.n === 1 });
      return { energy: c.e, hits: c.hits, legend };
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "festmc"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎤 축제 장기자랑 사회", "🎤 Festival talent show MC")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const bar = e => "🔥".repeat(Math.round(e / 20)) + "▫️".repeat(5 - Math.round(e / 20));
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        parts.push(el("p", "sub", L(`객석 열기 ${c.e} `, `Crowd energy ${c.e} `) + bar(c.e)));
        if (c.phase === "fill") {
          parts.push(el("p", null, P(MISHAP[c.mk])), el("p", null, L("시간을 메워야 한다.", "You need to fill the time.")));
          FILL.forEach((f, k) => { const b = btn(P(f), () => { const z = filler(k); note = z.ok ? L("객석이 따라온다. 휴, 살았다.", "The crowd goes along with it. Phew.") : L("어색한 침묵이 흐른다.", "An awkward silence settles."); open(); }); b.dataset.fill = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); });
          return frame(parts);
        }
        const a = ACTS[c.order[c.i]], isF = c.i === c.fslot;
        parts.push(el("p", null, L(`${c.i + 1}번째 무대: `, `Act ${c.i + 1}: `) + `${a[0]} ${P(a[1])}` + (isF ? L(` (${nm(c.friend)} 팀)`, ` (${nm(c.friend)}'s team)`) : "")));
        parts.push(el("p", "letter", P(a[3])));
        TONES.forEach((t, k) => { const b = btn(P(t), () => { const z = intro(k); note = (z.ok ? L("소개가 딱 맞았다. 박수가 크게 터진다.", "The intro lands. Big applause.") : L("소개와 무대 분위기가 어긋났다.", "The intro didn't match the act.")) + (z.done ? " " + L(`축제 끝! 마지막 열기 ${z.done.energy}.`, `Show's over! Final energy ${z.done.energy}.`) + (z.done.legend ? L(" 객석에서 사회자 이름을 연호한다!", " The crowd chants the MC's name!") : "") : ""); open(); }); b.dataset.tone = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); });
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`사회 ${S.n}번, 최고 열기 ${S.best}, 전설 ${S.legend}번`, `${S.n} shows, best energy ${S.best}, ${S.legend} legendary`)));
      if (!isDay()) { parts.push(el("p", null, L("봄 축제(5월 21일)와 가을 축제(10월 8일) 저녁 19~21시, 대강당 장기자랑 사회를 맡아요.", "MC the talent show at the auditorium on spring (May 21) and fall (Oct 8) festival nights, 19:00-21:00."))); return frame(parts); }
      if (S.key === key()) { parts.push(el("p", null, L("오늘 사회는 끝났어요. 목이 쉬었다.", "Today's show is done. Your voice is hoarse."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장기자랑은 19~21시.", "The talent show runs 19:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대강당(E15)으로 가요. 마이크가 기다린다.", "Head to the auditorium (E15). The mic awaits."))); return frame(parts); }
      const go = btn(L("🎤 무대에 오르기", "🎤 Take the stage"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪩", color: "#f2a65a", t: L("장기자랑 사회 중", "MCing the talent show"), m: L(`열기 ${S.cur.e}`, `Energy ${S.cur.e}`), go: open, urgent: true };
      if (ANY || !isDay() || S.key === key() || h() >= 21) return null;
      return { ic: "🪩", color: "#f2a65a", t: L("축제 장기자랑 사회", "Festival talent show MC"), m: L("대강당 19~21시", "Auditorium 19:00-21:00"), go: open, urgent: h() >= 17 };
    });
    K.festMC = { open, start, intro, filler, cur, fit, fill, ACTS, get state() { return S; } };
  });
})();