/* campus-profmail.js: ✉️ 교수님께 성적 문의 메일 쓰기. 중간, 기말이 B 아래(B, C, D)면 사흘 안에 한 통(시험마다 한 번).
   - 다섯 칸(제목, 첫인사, 본문, 부탁, 끝인사)마다 말 셋 가운데 고른다(보이는 순서는 섞임). 좋은 말 2점, 애매 1점, 곤란 0점.
     보내는 시각이 0~6시면 -1점(교수님도 주무신다).
   - 다음 날 10시쯤 답장: 8점 넘고 본문이 문항을 짚었으면(구체), 채점을 다시 본다. 정말 실수가 있었으면(시험마다 정해짐) 학점 한 단계 오름.
     5~7점이면 "공지된 기준표를 참고하세요." 4점 아래면 답이 없다.
   - 교수님 면담(campus-officehours.js) 기억이 있으면 답장이 조금 더 따뜻하다.
   이벤트 profMail {score, up, kind, grade}
   API: KRPG.profMail = {open(), due(), send(picks), PARTS, state}  저장 "kaist.profmail.v1"  끄기 ?profmail=0, 시험 ?profmailany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]profmail=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.profmail.v1", ANY = /[?&]profmailany=1\b/.test(location.search);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const UP = { D: "C", C: "B", B: "A" };
  // 칸: [이름, [[말, 점수]...]]
  const PARTS = [
    [["제목", "Subject"], [[["[과목명] 기말고사 채점 관련 문의드립니다 (학번, 이름)", "[Course] Question about final exam grading (ID, name)"], 2], [["질문 있습니다", "I have a question"], 1], [["(제목 없음)", "(no subject)"], 0]]],
    [["첫인사", "Greeting"], [[["안녕하세요 교수님, 이번 학기 수강생 OOO입니다.", "Dear Professor, this is OOO from your class this term."], 2], [["교수님 안녕하세요!", "Hi Professor!"], 1], [["저기요", "Excuse me"], 0]]],
    [["본문", "Body"], [[["3번 문항 풀이에서 중간 과정 점수가 어떻게 매겨졌는지 여쭙고 싶습니다.", "I'd like to ask how partial credit was given for the steps in question 3."], 2], [["성적이 생각보다 낮게 나와서 문의드립니다.", "My grade came out lower than I expected."], 1], [["장학금 때문에 꼭 올려 주셔야 합니다 ㅠㅠ", "I really need a higher grade for my scholarship ㅠㅠ"], 0]]],
    [["부탁", "Request"], [[["바쁘시겠지만 확인 부탁드립니다. 제가 잘못 이해했다면 알려 주세요.", "I know you're busy; please let me know if I've misunderstood."], 2], [["확인해 주시면 감사하겠습니다.", "I'd appreciate it if you could check."], 1], [["빨리 답장 주세요.", "Please reply quickly."], 0]]],
    [["끝인사", "Closing"], [[["감사합니다. OOO 올림", "Thank you. Sincerely, OOO"], 2], [["감사합니다!", "Thanks!"], 1], [["ㅎㅎ", "lol"], 0]]]
  ];
  const GRADES = ["B", "C", "D"];
  let S = { done: {}, wait: null, n: 0, up: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, done: o.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const sem = () => Math.floor(d() / 28) + 1;
    let lastExam = null; // {sem, kind, g, day}
    K.on("exam", e => { if (e?.kind === "mid" || e?.kind === "final") lastExam = { sem: sem(), kind: e.kind, g: e.grade, day: d() }; });
    function due() {
      if (S.wait) return null;
      let x = lastExam;
      if (!x && ANY) { const r = (K.exams?.state?.grades || []).slice(-1)[0]; if (r) x = { sem: r.sem, kind: r.kind, g: r.g, day: d() }; }
      if (!x || !GRADES.includes(x.g) || d() - x.day > 3) return null;
      const key = x.sem + ":" + x.kind; if (S.done[key]) return null;
      return { ...x, key };
    }
    function send(picks) {
      const x = due(); if (!x || !Array.isArray(picks) || picks.length !== PARTS.length || picks.some((p, i) => !PARTS[i][1][p])) return null;
      let score = picks.reduce((a, p, i) => a + PARTS[i][1][p][1], 0);
      const late = h() < 7; if (late) score -= 1;
      const specific = picks[2] === 0, slip = mix("slip:" + x.key) % 100 < 35;
      S.done[x.key] = 1; S.n++;
      S.wait = { at: d() + 1, key: x.key, sem: x.sem, kind: x.kind, g: x.g, score, specific, slip, late, lol: picks[4] === 2 };
      save(); K.emit("profMailSent", { score });
      return S.wait;
    }
    function bump(w) {
      const ex = K.exams?.state; if (!ex || !UP[w.g]) return false;
      const ng = UP[w.g], i = ex.grades.map((r, k) => [r, k]).filter(([r]) => r.sem === w.sem && r.kind === w.kind).map(([, k]) => k).pop();
      if (i == null) return false;
      ex.grades[i].g = ng; ex.taken[w.sem + ":" + w.kind] = ng;
      try { localStorage.setItem("kaist.exams.v1", JSON.stringify(ex)); } catch (e) {}
      return ng;
    }
    function reply() {
      const w = S.wait; if (!w || d() < w.at || h() < 10) return null;
      S.wait = null;
      const warm = (K.officeHours?.state?.rapport || 0) >= 2;
      let up = false, text;
      if (w.score >= 8 && w.specific) {
        if (w.slip) { const ng = bump(w); up = !!ng; S.up += up ? 1 : 0; text = L(`교수님 답장: "다시 확인해 보니 3번 부분 점수가 빠져 있었네요. 정정했습니다(${w.g} → ${ng}). 꼼꼼히 봐 줘서 고마워요."`, `Professor's reply: "Checking again, partial credit on Q3 was missing. Corrected (${w.g} → ${ng}). Thanks for reading so carefully."`); }
        else text = L("교수님 답장: \"채점 기준을 다시 봤는데 맞게 매겨졌어요. 3번은 두 번째 줄 식에서 부호가 바뀌었어요. 다음엔 꼭 맞힐 거예요.\"", "Professor's reply: \"I rechecked against the rubric and it's correct. In Q3 the sign flipped on the second line. You'll get it next time.\"");
        if (warm) text += L(" 면담 때 질문 좋았어요.", " Good questions at office hours, by the way.");
      } else if (w.score >= 5) text = L("교수님 답장: \"공지된 채점 기준표를 참고하세요.\" (한 줄)", "Professor's reply: \"Please refer to the posted rubric.\" (one line)");
      else text = null;
      S.last = { day: d(), score: w.score, up, replied: !!text, g: w.g }; save();
      K.rpg?.addXP?.(text ? 15 : 5, L("교수님께 메일", "Email to professor"));
      K.emit("profMail", { score: w.score, up, kind: w.kind, grade: w.g });
      K.toast?.(text ? "✉️ " + text : w.lol ? L("✉️ 하루가 지나도 답장이 없다. 보낸 메일을 다시 읽어 보니 끝의 'ㅎㅎ'가 눈에 밟힌다.", "✉️ A day later, no reply. Rereading the email, that 'lol' at the end stands out.") : L("✉️ 하루가 지나도 답장이 없다. 보낸 메일을 다시 읽어 보니 좀 급했던 것 같다.", "✉️ A day later, no reply. Rereading the email, it sounds a bit pushy."), true);
      return S.last;
    }
    K.onFrame(() => { if (S.wait && d() >= S.wait.at && h() >= 10) reply(); });

    let dialog = null, picks = [null, null, null, null, null];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "profmail"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("✉️ 교수님께 메일", "✉️ Email to the professor")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], x = due();
      if (S.wait) { parts.push(el("p", null, L("보냈어요. 답장은 내일 오전쯤.", "Sent. Expect a reply tomorrow morning."))); return frame(parts); }
      if (!x) { parts.push(el("p", null, S.last ? L(`지난 메일 ${S.last.score}점짜리, ${S.last.up ? "학점 정정됨" : S.last.replied ? "답장 받음" : "답장 없음"}.`, `Last email scored ${S.last.score}, ${S.last.up ? "grade corrected" : S.last.replied ? "got a reply" : "no reply"}.`) : L("시험 성적이 아쉬울 때 사흘 안에 문의 메일을 쓸 수 있어요.", "When an exam grade stings, you can email within three days."))); return frame(parts); }
      parts.push(el("p", "sub", L(`${x.kind === "mid" ? "중간고사" : "기말고사"} ${x.g}. 정중하고 구체적일수록 좋아요.`, `${x.kind === "mid" ? "Midterm" : "Final"}: ${x.g}. Polite and specific works best.`) + (h() < 7 ? L(" (지금은 새벽이에요)", " (It's the middle of the night)") : "")));
      PARTS.forEach((pt, i) => {
        parts.push(el("p", null, P(pt[0])));
        const order = [0, 1, 2].sort((a, b) => mix("pm" + x.key + i + a) - mix("pm" + x.key + i + b));
        for (const k of order) { const b = btn((picks[i] === k ? "✅ " : "") + P(pt[1][k][0]), () => { picks[i] = k; open(); }); b.dataset.part = i; b.dataset.opt = k; b.style.cssText += ";display:block;margin:3px 0;white-space:normal;text-align:left"; parts.push(b); }
      });
      if (picks.every(p => p != null)) { const b = btn(L("📨 보내기", "📨 Send"), () => { send(picks); picks = [null, null, null, null, null]; open(); }); b.dataset.send = "1"; parts.push(b); }
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const x = due(); if (!x || ANY) return null;
      return { ic: "✉️", color: "#c3b4e8", t: L("성적 문의 메일", "Grade inquiry email"), m: L(`${x.g}, 사흘 안에`, `${x.g}, within 3 days`), go: open, later: true };
    });
    K.profMail = { open, due, send, reply, PARTS, get state() { return S; } };
  });
})();
