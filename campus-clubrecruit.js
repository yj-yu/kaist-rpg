/* campus-clubrecruit.js: 📣 동아리 박람회 신입 부원 모집. 봄 박람회(campus-club-fair.js, 3월 3~13일 평일 10~17시) 동안 학생회관(W2) 80m에서, 하루 한 번.
   - 정회원 이상인 동아리 천막을 하루 맡는다. 시간 100분. 새내기(지어낸 사람) 여덟 명이 차례로 와서 한마디 한다.
   - 그 말 속 바람(실력 늘기, 친구 사귀기, 무대와 대회, 부담 없음)에 맞는 홍보 카드를 고르면 가입(10분). 안 맞으면 "생각해 볼게요"(10분).
     사탕만 보러 온 사람에겐 "사탕 드리고 보내기"(2분)가 낫다. 홍보하면 10분을 쓴다. 시간이 떨어지면 남은 사람은 못 만난다.
   - 가입 수만큼 동아리 평판 +4(K.clubs.addRep), XP. 이벤트 clubRecruit {id, n, seen}
   API: KRPG.clubRecruit = {open(), start(id), pitch(k), cur(), PITCH, state}  저장 "kaist.clubrecruit.v1"  끄기 ?clubrecruit=0, 시험 ?recruitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]clubrecruit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.clubrecruit.v1", ANY = /[?&]recruitany=1\b/.test(location.search), TIME = 100;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const PITCH = {
    skill: ["📈 \"처음 와도 선배들이 하나하나 가르쳐 줘요.\"", "📈 \"Seniors teach you step by step, even from zero.\""],
    friends: ["🍻 \"동기들이랑 금방 친해져요. 모임 끝나면 꼭 밥 먹어요.\"", "🍻 \"You'll bond with your year fast. We always eat together after.\""],
    stage: ["🏆 \"학기 끝에 발표회랑 대회가 있어요. 결과가 남아요.\"", "🏆 \"There's a showcase and a contest each term. You'll have something to show.\""],
    light: ["🕊️ \"매주 안 와도 돼요. 시험 기간엔 다 쉬어요.\"", "🕊️ \"No need to come every week. Everyone rests during exams.\""],
    candy: ["🍬 사탕 드리고 보내기", "🍬 Hand over candy and let them go"]
  };
  const SAYS = {
    skill: [["처음인데 정말 배울 수 있어요?", "I'm a total beginner. Can I really learn?"], ["실력 좀 제대로 늘리고 싶어서요.", "I want to actually get good at something."], ["선배들이 직접 가르쳐 줘요?", "Do seniors actually teach you?"]],
    friends: [["아는 사람이 하나도 없어서요...", "I don't know anyone here..."], ["동기 많이 생겨요?", "Will I make lots of friends in my year?"], ["모임 끝나고 같이 밥도 먹어요?", "Do you eat together after meetings?"]],
    stage: [["발표회 같은 것도 해요?", "Do you have showcases or anything?"], ["대회 나가 보고 싶었어요.", "I've always wanted to enter a contest."], ["뭔가 결과물이 남는 활동이 좋아요.", "I like activities where you end up with something."]],
    light: [["과제가 벌써 많아서 시간이...", "I already have so much homework..."], ["매주 꼭 나가야 해요?", "Do I have to come every week?"], ["부담 없는 데 찾고 있어요.", "I'm looking for something low-pressure."]],
    candy: [["와, 사탕이다.", "Oh, candy."], ["(사탕 바구니만 보고 있다)", "(Staring only at the candy bowl)"], ["친구 기다리는 중이에요.", "Just waiting for a friend."]]
  };
  const TAGS = ["skill", "friends", "stage", "light", "candy"];
  const NAMES = [["새내기 지우", "Fresher Jiu"], ["새내기 현서", "Fresher Hyunseo"], ["새내기 은호", "Fresher Eunho"], ["새내기 다온", "Fresher Daon"], ["새내기 시우", "Fresher Siu"], ["새내기 나연", "Fresher Nayeon"], ["새내기 준", "Fresher Jun"], ["새내기 하린", "Fresher Harin"]];
  let S = { day: -1, n: 0, total: 0, best: 0, run: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, cal = () => K.clock?.calendar || {};
    const fair = () => ANY || (cal().month === 3 && cal().date >= 3 && cal().date <= 13 && cal().weekday >= 1 && cal().weekday <= 5 && h() >= 10 && h() < 17);
    const near = () => { if (ANY) return true; const B = (K.buildings || []).find(b => b.b?.d === "W2"), p = K.player?.pos; return !!B && !!p && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 80; };
    const clubs = () => { const st = K.clubs?.state?.in || {}; return Object.keys(st).filter(id => (st[id].rank || 0) >= 1); };
    const cname = id => { const c = (K.clubs?.list?.() || []).find(c => c.id === id); return c ? `${c.ic || ""} ${L(c.n, c.en)}`.trim() : id; };
    function start(id) {
      if (S.run || S.day === d() || !fair() || !near() || !clubs().includes(id)) return null;
      const seed = "cr" + d() + id, q = [];
      for (let i = 0; i < 8; i++) { const r = mix(seed + i), tag = TAGS[r % 10 < 2 ? 4 : r % 4]; q.push({ tag, say: (r >>> 8) % 3, who: (r >>> 12) % NAMES.length }); }
      S.day = d(); S.run = { id, q, i: 0, t: TIME, got: 0, log: [] }; save(); return S.run;
    }
    const cur = () => S.run;
    function pitch(k) {
      const r = S.run; if (!r || !PITCH[k] || r.i >= r.q.length) return null;
      const v = r.q[r.i], cost = k === "candy" ? 2 : 10;
      const ok = k === v.tag && k !== "candy";
      if (ok) r.got++;
      r.t -= cost; r.log.push([v.tag, k, ok]); r.i++; save();
      if (r.t <= 0 || r.i >= r.q.length) return end();
      return { ok, tag: v.tag };
    }
    function end() {
      const r = S.run; S.run = null; S.n++; S.total += r.got; S.best = Math.max(S.best, r.got);
      S.last = { day: d(), id: r.id, got: r.got, seen: r.i }; save();
      K.clubs?.addRep?.(r.id, r.got * 4, "recruit");
      K.clock?.advance?.(TIME - Math.max(0, r.t));
      K.rpg?.addXP?.(15 + r.got * 8, L("동아리 홍보", "Club recruiting"));
      K.emit("clubRecruit", { id: r.id, n: r.got, seen: r.i });
      return { done: true, ...S.last };
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "clubrecruit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📣 동아리 신입 모집", "📣 Club recruiting")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r) {
        const v = r.q[r.i];
        parts.push(el("p", "sub", L(`${cname(r.id)} 천막, 남은 시간 ${r.t}분, 가입 ${r.got}명, ${r.i + 1}/8번째 손님`, `${cname(r.id)} tent, ${r.t} min left, ${r.got} signed, visitor ${r.i + 1}/8`)));
        parts.push(el("p", "say", `${P(NAMES[v.who])}: "${P(SAYS[v.tag][v.say])}"`));
        for (const k of Object.keys(PITCH).sort((a, b) => mix(r.i + a + d()) - mix(r.i + b + d()))) { const b = btn(P(PITCH[k]), () => { const x = pitch(k); note = x?.done ? L(`천막 정리. 오늘 ${x.got}명 가입, ${x.seen}명 만남.`, `Packing up. ${x.got} signed up today, ${x.seen} met.`) : x?.ok ? L("\"오, 저 할래요!\" 가입서에 이름을 적었다.", "\"Oh, I'm in!\" They write their name on the form.") : x?.tag === "candy" ? L("사탕을 받아 들고 웃으며 지나간다.", "They take a candy and wander off smiling.") : L("\"음... 생각해 볼게요.\"", "\"Hmm... I'll think about it.\""); open(); }); b.dataset.pitch = k; b.style.cssText += ";display:block;margin:4px 0;white-space:normal;text-align:left"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`지금까지 모은 신입 ${S.total}명, 하루 최고 ${S.best}명`, `Recruits so far ${S.total}, best day ${S.best}`)));
      if (!fair()) { parts.push(el("p", null, L("봄 동아리 박람회(3월 3~13일 평일 10~17시)에 천막을 맡을 수 있어요.", "You can staff a tent during the spring club fair (Mar 3-13, weekdays 10:00-17:00)."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("학생회관 앞 박람회 천막으로 가요.", "Head to the fair tents in front of the student union."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 천막 당번은 끝. 목이 쉬었다.", "Your tent shift is over. Your voice is hoarse."))); return frame(parts); }
      const cs = clubs();
      if (!cs.length) { parts.push(el("p", null, L("정회원 이상인 동아리가 있어야 천막을 맡을 수 있어요.", "You need to be at least a full member of a club to staff its tent."))); return frame(parts); }
      for (const id of cs) { const b = btn(L(`📣 ${cname(id)} 천막 맡기`, `📣 Staff the ${cname(id)} tent`), () => { start(id); open(); }); b.dataset.club = id; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "📣", color: "#f5b971", t: L("동아리 천막 당번 중", "On tent duty"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (ANY || !fair() || S.day === d() || !clubs().length) return null;
      return { ic: "📣", color: "#f5b971", t: L("동아리 박람회 천막", "Club fair tent"), m: L("신입 부원 모으기", "Recruit freshers"), go: open, urgent: true };
    });
    K.clubRecruit = { open, start, pitch, cur, PITCH, get state() { return S; } };
  });
})();
