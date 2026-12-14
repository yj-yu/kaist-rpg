/* campus-ciphernight.js: 🏴 보안 동아리 암호 입문 밤. 수요일 19~22시, IT융합빌딩(N1) 건물 카드에서 주마다 한 번.
   - 선배가 낸 입문 문제 셋을 푼다. 암호문 끝에는 늘 FLAG{...}가 들어 있다(알려진 글자 = 실마리).
     1) 시저 암호: 글자마다 같은 칸만큼 밀었다. 바퀴 하나를 돌려 맞춘다.
     2) 비제네르 암호: 열쇠 글자 셋이 돌아가며 민다. 바퀴 셋. "FLAG"가 어디서 시작하는지 알면 열쇠가 나온다.
     3) 레일 펜스: 글자를 지그재그로 레일 여러 줄에 써서 줄마다 읽었다. 레일 수(2~6)를 고른다.
   - 바퀴를 돌리면 풀린 글이 바로 보인다. 제출해서 맞으면 다음 문제. 첫 제출에 맞히면 별 하나(문제 셋, 별 셋까지), 틀리면 다시.
   - 친구(우정 1단계)와 오면 문제마다 실마리 하나(시저는 E가 가장 흔하다, 비제네르는 열쇠 첫 글자, 레일은 홀짝)(why cipherNight, 우정 +2, 별 셋이면 +3).
   이벤트 cipherNight {stars, friend, first}
   API: KRPG.cipherNight = {open(), start(friend), turn(k, d), setRails(n), submit(), hint(), cur(), caesar, vig, rail, unrail, make, state}  저장 "kaist.ciphernight.v1"  끄기 ?ciphernight=0, 시험 ?ciphernightany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ciphernight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ciphernight.v1", ANY = /[?&]ciphernightany=1\b/.test(location.search), CODE = "N1";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const isL = c => c >= "A" && c <= "Z";
  // 시저: 글자마다 k 칸 앞으로
  const caesar = (s, k) => [...s].map(c => isL(c) ? A[(A.indexOf(c) + k + 2600) % 26] : c).join("");
  // 비제네르: 글자에만 열쇠를 돌려 적용(sign +1 암호화, -1 풀기)
  function vig(s, key, sign) { let i = 0; return [...s].map(c => { if (!isL(c)) return c; const k = key[i++ % key.length]; return A[(A.indexOf(c) + sign * k + 2600) % 26]; }).join(""); }
  // 레일 펜스(빈칸 포함 모든 글자)
  function railIdx(n, r) { const rows = Array.from({ length: r }, () => []); let y = 0, dy = 1; for (let i = 0; i < n; i++) { rows[y].push(i); if (r > 1) { if (y === 0) dy = 1; else if (y === r - 1) dy = -1; y += dy; } } return rows.flat(); }
  const rail = (s, r) => railIdx(s.length, r).map(i => s[i]).join("");
  function unrail(s, r) { const idx = railIdx(s.length, r), out = Array(s.length); idx.forEach((p, k) => { out[p] = s[k]; }); return out.join(""); }
  const MSG = ["MEET AT THE DUCK POND AFTER THE LAST CLASS", "THE GEESE KNOW WHERE THE SNACKS ARE HIDDEN", "BRING YOUR LAPTOP AND A WARM JACKET TONIGHT", "THE SECRET IS UNDER THE THIRD BENCH", "NEVER REUSE THE SAME PASSWORD TWICE", "THE LIBRARY CLOSES LATE DURING EXAM WEEK", "ALWAYS CHECK THE SENDER BEFORE YOU CLICK"];
  const FLAGS = ["GOOSE", "NIGHTOWL", "BLUEPRINT", "KIMCHI", "SANDBOX", "SUNRISE", "TEAPOT", "PIXEL", "BOOKWORM", "PUDDLE", "HONEYBEE", "COMPASS"];
  function make(seed) {
    let v = mix("cn" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const used = new Set(), pickM = () => { let i; do i = R(MSG.length); while (used.has("m" + i)); used.add("m" + i); return MSG[i]; }, pickF = () => { let i; do i = R(FLAGS.length); while (used.has("f" + i)); used.add("f" + i); return FLAGS[i]; };
    const p1 = `${pickM()} FLAG{${pickF()}}`, k1 = 3 + R(21);
    const p2 = `${pickM()} FLAG{${pickF()}}`, k2 = [1 + R(25), 1 + R(25), 1 + R(25)];
    const p3 = `FLAG{${pickF()}} ${pickM()}`, k3 = 2 + R(5);
    return [
      { t: "caesar", plain: p1, key: [k1], ct: caesar(p1, k1) },
      { t: "vig", plain: p2, key: k2, ct: vig(p2, k2, 1) },
      { t: "rail", plain: p3, key: [k3], ct: rail(p3, k3) }
    ];
  }
  const decode = (q, w) => q.t === "caesar" ? caesar(q.ct, -w[0]) : q.t === "vig" ? vig(q.ct, w, -1) : unrail(q.ct, w[0]);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = q => q.t === "rail" ? [1] : q.t === "vig" ? [0, 0, 0] : [0];
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const qs = make(wk());
      S.cur = { qs, i: 0, w: blank(qs[0]), tries: 0, stars: 0, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const Q = () => S.cur.qs[S.cur.i];
    function turn(k, dl) { const c = S.cur; if (!c || Q().t === "rail" || !(k >= 0 && k < c.w.length)) return null; c.w[k] = (c.w[k] + dl + 26) % 26; save(); return c.w[k]; }
    function setRails(n) { const c = S.cur; if (!c || Q().t !== "rail" || !(n >= 2 && n <= 6)) return null; c.w[0] = n; save(); return n; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null; c.hinted = true;
      const q = Q(); if (q.t === "vig") c.w[0] = q.key[0]; save(); return q.t;
    }
    function submit() {
      const c = S.cur; if (!c) return null;
      const q = Q(), ok = decode(q, c.w) === q.plain; c.tries++;
      if (!ok) { save(); return { ok: false }; }
      const st = c.tries === 1 ? 1 : 0; c.stars += st; c.i++; K.clock?.advance?.(40);
      const res = { ok: true, stars: st, flag: (q.plain.match(/FLAG\{[A-Z]+\}/) || [""])[0] };
      if (c.i >= c.qs.length) { res.end = finish(); return res; }
      c.w = blank(Q()); c.tries = 0; c.hinted = false; save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 3 ? 3 : 2, "cipherNight");
      K.rpg?.addXP?.(30 + c.stars * 10, L("보안 동아리 암호 입문 밤", "Security club cipher night"));
      K.emit("cipherNight", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ciphernight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏴 보안 동아리 암호 입문 밤", "🏴 Security club cipher night")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NAMES = { caesar: ["시저 암호", "Caesar cipher"], vig: ["비제네르 암호", "Vigenère cipher"], rail: ["레일 펜스", "Rail fence"] };
    const mono = (txt, cls) => { const p = el("p", cls, txt); p.style.cssText = "font-family:ui-monospace,monospace;word-break:break-all;letter-spacing:1px"; return p; };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const q = Q();
        parts.push(el("p", "sub", L(`문제 ${c.i + 1}/3: ${NAMES[q.t][0]}. 별 ${c.stars}개`, `Problem ${c.i + 1}/3: ${NAMES[q.t][1]}. ${c.stars} stars`)));
        parts.push(el("p", "letter", q.t === "caesar" ? L("모든 글자를 같은 칸만큼 밀었어요. 바퀴를 돌려 말이 되게 맞춰요.", "Every letter shifted the same amount. Turn the wheel until it reads.") : q.t === "vig" ? L("열쇠 글자 셋이 돌아가며 밀었어요(빈칸, 기호는 건너뜀). 끝의 FLAG{ 를 실마리로 써 봐요.", "Three key letters take turns shifting (spaces and symbols skipped). Use the FLAG{ near the end as a crib.") : L("글자를 지그재그로 레일 몇 줄에 쓴 뒤 줄마다 이어 읽었어요. 레일 수를 맞혀요.", "Letters were written in a zigzag over a few rails, then read rail by rail. Find the rail count.")));
        parts.push(el("div", "sub", L("암호문", "Ciphertext")), mono(q.ct));
        parts.push(el("div", "sub", L("풀어 본 글", "Your decode")), mono(decode(q, c.w), "say"));
        if (q.t === "rail") {
          const r = el("div", "row"); [2, 3, 4, 5, 6].forEach(n => { const b = btn((c.w[0] === n ? "✅ " : "") + L(`레일 ${n}`, `${n} rails`), () => { setRails(n); open(); }); b.dataset.rails = n; r.append(b); }); parts.push(r);
        } else {
          c.w.forEach((k, i) => {
            const r = el("div", "row"); r.append(el("span", null, q.t === "vig" ? L(`열쇠 ${i + 1}: ${A[k]}`, `Key ${i + 1}: ${A[k]}`) : L(`밀기 ${k}칸 (A→${A[k]})`, `Shift ${k} (A→${A[k]})`)));
            [[-5, "−5"], [-1, "−1"], [1, "+1"], [5, "+5"]].forEach(([dl, t]) => { const b = btn(t, () => { turn(i, dl); open(); }); b.dataset.turn = i + ":" + dl; r.append(b); });
            parts.push(r);
          });
        }
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 실마리`, `🙋 Hint from ${nm(c.friend)}`), () => { const t = hint(); if (t) note = t === "caesar" ? L(`${nm(c.friend)}: "영어에선 E가 제일 많이 나와. 암호문에서 제일 흔한 글자를 E로 맞춰 봐."`, `${nm(c.friend)}: "E is the most common English letter. Line up the most frequent letter with E."`) : t === "vig" ? L(`${nm(c.friend)}: "첫 열쇠 글자는 ${A[Q().key[0]]}야. 나머지 둘은 FLAG 자리로 찾아."`, `${nm(c.friend)}: "The first key letter is ${A[Q().key[0]]}. Find the other two from where FLAG sits."`) : L(`${nm(c.friend)}: "레일 수는 ${Q().key[0] % 2 ? "홀수" : "짝수"}야. 첫 줄 맨 앞이 F인지 봐."`, `${nm(c.friend)}: "The rail count is ${Q().key[0] % 2 ? "odd" : "even"}. Check the decode starts with F."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(L("🚩 플래그 제출", "🚩 Submit flag"), () => {
          const z = submit(); if (!z) return;
          note = z.ok ? (z.stars ? L(`${z.flag} 정답! 한 번에 맞혔다.`, `${z.flag} correct! First try.`) : L(`${z.flag} 정답.`, `${z.flag} correct.`)) : L("선배: \"아직 말이 안 되는데? 다시 돌려 봐.\"", "Senior: \"That doesn't read yet. Keep turning.\"");
          if (z.end) note += " " + L(`오늘 문제 끝. 별 ${z.end.stars}개.`, `That's all for tonight. ${z.end.stars} stars.`);
          open();
        }); go.dataset.go = "submit"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 참여, 별 ${S.stars}개`, `${S.n} nights, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 19~22시, IT융합빌딩에서 보안 동아리가 암호 입문 밤을 열어요.", "Wednesdays 19:00-22:00, the security club runs a cipher night in the ITC building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 문제는 다 풀었어요. 화이트보드에 FLAG가 잔뜩 적혀 있다.", "You've solved this week's set. The whiteboard is covered in FLAGs."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("입문 밤은 19~22시예요.", "Cipher night runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("선배: \"옛날 암호는 지금 보면 장난감이지만, 깨는 생각법은 그대로예요. 아는 글자 하나에서 시작하는 거죠.\"", "Senior: \"Old ciphers are toys now, but the way you break them hasn't changed. Start from one letter you know.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🏴 문제 받기", "🏴 Get the problems"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#ciphernight-card")?.remove();
      const box = el("div", "fact"); box.id = "ciphernight-card";
      const b = btn(L("🏴 암호 입문 밤", "🏴 Cipher night"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏴", color: "#94a3b8", t: L("암호 푸는 중", "Breaking ciphers"), m: L(`문제 ${S.cur.i + 1}/3`, `Problem ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🏴", color: "#94a3b8", t: L("보안 동아리 암호 입문 밤", "Security club cipher night"), m: L("수 19~22시, N1", "Wed 19:00-22:00, N1"), go: open, later: h() < 17 };
    });
    K.cipherNight = { open, start, turn, setRails, submit, hint, cur, caesar, vig, rail, unrail, decode, make, get state() { return S; } };
  });
})();
