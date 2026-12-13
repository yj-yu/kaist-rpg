/* campus-zooday.js: 🦒 보문산 아래 동물원 겸 놀이공원 하루. 중구 남쪽 동네(junggu-south) 정류장 300m 안, 10~18시, 하루 한 번. 입장 9000원.
   - 친구(우정 1단계 이상) 하나와 같이 가거나 혼자 간다. 친구는 좋아하는 것 둘, 싫어하는 것 하나가 있다(동물, 놀이기구, 무서운 기구, 공연, 간식). 처음엔 모르고, 같이 다니며 알게 된다.
   - 놀거리 여덟: 고를 때마다 걷기 10분 + 줄(시각마다 다름, 12~15시가 제일 김) + 타는 시간. 기린 먹이 주기는 11시, 15시대만, 퍼레이드는 16시대만.
   - 친구가 좋아하는 걸 고르면 기분 +2, 싫어하는 걸 고르면 "밑에서 기다릴게"(기분 -1, 재미 반). 18시에 문 닫는다.
   - 끝나면 XP 40 + 재미/2, 친구 기분 4 이상이면 우정 +2, 아니면 +1(why "zoo"). 친구 취향은 취향 노트 zoo 칸에.
   이벤트 zooDay {step: "go"|"done", mate, picks, fun, mood, n}
   API: KRPG.zooDay = {open(), go(mate), pick(id), end(), queue(id, h), likes(id), ATTR, state}  저장 "kaist.zooday.v1"  끄기 ?zooday=0, 시험 ?zoodayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]zooday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.zooday.v1", ANY = /[?&]zoodayany=1\b/.test(location.search), PLACE = "junggu-south", FEE = 9000;
  const KINDS = { animal: ["동물", "animals"], ride: ["놀이기구", "rides"], scary: ["무서운 기구", "scary rides"], show: ["공연", "shows"], snack: ["간식", "snacks"] };
  // id, 아이콘, 이름, 종류, 기본 줄(분), 타는 시간(분), 재미
  const ATTR = [
    ["giraffe", "🦒", ["기린 먹이 주기", "Feed the giraffes"], "animal", 15, 15, 9],
    ["safari", "🚙", ["사파리 버스", "Safari bus"], "animal", 30, 25, 10],
    ["penguin", "🐧", ["펭귄 산책 구경", "Penguin parade watch"], "animal", 5, 20, 6],
    ["carousel", "🎠", ["회전목마", "Carousel"], "ride", 10, 10, 5],
    ["viking", "🏴‍☠️", ["바이킹", "Pirate ship"], "scary", 25, 10, 9],
    ["drop", "🗼", ["자이로드롭", "Drop tower"], "scary", 35, 5, 11],
    ["parade", "🎉", ["꽃동산 퍼레이드", "Flower garden parade"], "show", 0, 30, 8],
    ["churros", "🥖", ["츄러스 가게", "Churro stand"], "snack", 10, 10, 4]
  ];
  let S = { day: -1, n: 0, cur: null, seen: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KL = Object.keys(KINDS);

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const pname = () => K.transit?.nameOf?.(PLACE) || L("중구 남쪽", "South Jung-gu");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 10 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    // 친구마다 고정: 좋아하는 둘, 싫어하는 하나
    function likes(id) {
      const a = mix(id + ":zoo") % KL.length, b = (a + 1 + mix(id + ":zoo2") % (KL.length - 1)) % KL.length;
      let x = mix(id + ":zoo3") % KL.length; while (x === a || x === b) x = (x + 1) % KL.length;
      return { like: [KL[a], KL[b]], hate: KL[x] };
    }
    const at = id => ATTR.find(a => a[0] === id);
    function queue(id, hh = h()) {
      const a = at(id); if (!a) return 0;
      const peak = hh >= 12 && hh < 15 ? 1.6 : hh >= 16 ? .7 : 1;
      return Math.round(a[4] * peak + (mix(d() + ":" + id + ":" + Math.floor(hh)) % 4) * 3);
    }
    const avail = id => id === "giraffe" ? (h() >= 11 && h() < 12) || (h() >= 15 && h() < 16) : id === "parade" ? h() >= 16 && h() < 17 : true;
    function go(mate) {
      if (S.day === d() || S.cur || !near() || !openNow()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      if (!K.wallet?.spend?.(FEE, L("동물원 입장", "Zoo admission")) && K.wallet) return null;
      S.day = d(); S.cur = { mate: mate || null, picks: [], fun: 0, mood: 0, learned: [] }; save();
      K.emit("zooDay", { step: "go", mate: mate || null, picks: [], fun: 0, mood: 0, n: S.n });
      return S.cur;
    }
    function end() {
      const c = S.cur; if (!c) return null;
      S.cur = null; S.n++; save();
      K.rpg?.addXP?.(40 + Math.round(c.fun / 2), L("동물원 나들이", "Zoo day"));
      K.life?.add?.("fun", Math.min(60, c.fun * 2));
      if (c.mate) {
        K.bonds?.add?.(c.mate, c.mood >= 4 ? 2 : 1, "zoo");
        if (c.learned.length) { S.seen[c.mate] = Array.from(new Set([...(S.seen[c.mate] || []), ...c.learned])); save(); }
        const fav = c.learned.find(k => k[0] !== "!"); if (fav) K.friendNote?.learn?.(c.mate, "zoo", fav);
      }
      K.emit("zooDay", { step: "done", mate: c.mate, picks: c.picks, fun: c.fun, mood: c.mood, n: S.n });
      return c;
    }
    function pick(id) {
      const c = S.cur, a = at(id); if (!c || !a || !avail(id) || c.picks.includes(id) && a[3] !== "snack") return null;
      const q = queue(id), mins = 10 + q + a[5];
      K.clock?.advance?.(mins);
      let fun = a[6], line = null, moodD = 0;
      if (c.mate) {
        const lk = likes(c.mate);
        if (lk.like.includes(a[3])) { moodD = 2; line = L(`${nm(c.mate)}의 눈이 반짝인다. "이거 진짜 좋아해!"`, `${nm(c.mate)}'s eyes light up. "I love this!"`); if (!c.learned.includes(a[3])) c.learned.push(a[3]); }
        else if (lk.hate === a[3]) { moodD = -1; fun = Math.round(fun / 2); line = L(`${nm(c.mate)}: "난… 밑에서 기다릴게." 혼자 탔다.`, `${nm(c.mate)}: "I'll… wait down here." You go alone.`); if (!c.learned.includes("!" + a[3])) c.learned.push("!" + a[3]); }
        else { moodD = 1; line = L(`${nm(c.mate)}도 그럭저럭 즐거워 보인다.`, `${nm(c.mate)} seems to enjoy it well enough.`); }
      }
      c.mood += moodD; c.fun += fun; c.picks.push(id); save();
      if (h() >= 18) { const r = end(); return { closed: true, line, r, mins }; }
      return { line, mins, fun, q };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "zooday"; document.body.append(dialog); }
      dialog.replaceChildren(el("h2", null, L("🦒 동물원 겸 놀이공원", "🦒 Zoo and amusement park")), ...parts, btn(L("닫기", "Close"), () => dialog.close()));
      if (!dialog.open) dialog.showModal();
    }
    function doneBox(c) {
      const box = el("div"); box.id = "zooday-done";
      box.append(el("p", "say", L(`문 닫을 시간. 오늘 ${c.picks.length}곳을 돌았다. 재미 ${c.fun}.`, `Closing time. You visited ${c.picks.length} spots today. Fun ${c.fun}.`)));
      if (c.mate) {
        const lk = likes(c.mate);
        box.append(el("p", null, c.mood >= 4 ? L(`${emo(c.mate)} ${nm(c.mate)}: "오늘 완전 내 취향이었어. 또 오자!" (우정 +2)`, `${emo(c.mate)} ${nm(c.mate)}: "Today was totally my thing. Let's come again!" (bond +2)`)
          : L(`${emo(c.mate)} ${nm(c.mate)}: "다리 아프다. 그래도 재밌었어." (우정 +1)`, `${emo(c.mate)} ${nm(c.mate)}: "My legs hurt. Still fun, though." (bond +1)`)));
        const known = c.learned.filter(k => k[0] !== "!").map(k => P(KINDS[k])), hate = c.learned.filter(k => k[0] === "!").map(k => P(KINDS[k.slice(1)]));
        if (known.length || hate.length) box.append(el("p", "sub", L(`알게 된 것: 좋아함 ${known.join(", ") || "?"}, 싫어함 ${hate.join(", ") || "?"}`, `Learned: likes ${known.join(", ") || "?"}, dislikes ${hate.join(", ") || "?"}`)));
        else box.append(el("p", "sub", L(`${nm(c.mate)}의 취향은 아직 잘 모르겠다. 좋아하는 건 ${P(KINDS[lk.like[0]])} 쪽일까?`, `Still not sure what ${nm(c.mate)} likes. Maybe ${P(KINDS[lk.like[0]])}?`)));
      }
      return box;
    }
    function render(msg) {
      const c = S.cur; if (!c) return open();
      const parts = [];
      const hh = h(), mm = Math.floor(((K.clock?.minutes ?? hh * 60) % 60));
      parts.push(el("p", "sub", L(`${Math.floor(hh)}시 ${mm}분, 18시에 문 닫아요. 재미 ${c.fun}`, `${Math.floor(hh)}:${String(mm).padStart(2, "0")}, closes at 18:00. Fun ${c.fun}`) + (c.mate ? L(", 함께: ", ", with ") + `${emo(c.mate)} ${nm(c.mate)}` : "")));
      if (msg) parts.push(msg);
      ATTR.forEach(a => {
        const ok = avail(a[0]) && !(c.picks.includes(a[0]) && a[3] !== "snack");
        const note = !avail(a[0]) ? (a[0] === "giraffe" ? L("11시, 15시대만", "11:00 and 15:00 hours only") : L("16시대만", "16:00 hour only")) : c.picks.includes(a[0]) && a[3] !== "snack" ? L("다녀옴", "done") : L(`줄 ${queue(a[0])}분`, `line ${queue(a[0])} min`);
        const b = btn(`${a[1]} ${P(a[2])} (${note})`, () => {
          const r = pick(a[0]); if (!r) return render();
          if (r.closed) return frame([doneBox(r.r)]);
          const box = el("div"); box.id = "zooday-last";
          box.append(el("p", "say", L(`${a[1]} ${P(a[2])}: 줄 ${r.q}분, 재미 +${r.fun}`, `${a[1]} ${P(a[2])}: ${r.q} min line, fun +${r.fun}`)));
          if (r.line) box.append(el("p", null, r.line));
          render(box);
        });
        b.dataset.attr = a[0]; b.disabled = !ok; parts.push(b);
      });
      const e = btn(L("🏠 이제 돌아간다", "🏠 Head home now"), () => { const r = end(); if (r) frame([doneBox(r)]); });
      e.dataset.attr = "end"; parts.push(e);
      frame(parts);
    }
    function open() {
      if (S.cur) return render();
      const parts = [];
      if (S.day === d()) parts.push(el("p", null, L("오늘은 이미 다녀왔어요. 다리가 아직 얼얼해요.", "You already went today. Your legs are still buzzing.")));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 보문산 아래에 있어요. 10~18시, 입장 9000원.`, `It's below Bomunsan near ${pname()}. 10:00-18:00, admission ₩9,000.`)));
      else if (!openNow()) parts.push(el("p", null, L("10~18시에 열어요.", "Open 10:00-18:00.")));
      else {
        parts.push(el("p", null, L("매표소 앞. 누구랑 같이 돌까요? (입장 9000원)", "At the ticket booth. Who's coming with you? (₩9,000)")));
        const fs = friends().sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0)).slice(0, 4);
        fs.forEach(id => { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (go(id)) render(); else open(); }); b.dataset.mate = id; parts.push(b); });
        const b = btn(L("🙂 혼자 간다", "🙂 Go alone"), () => { if (go(null)) render(); else open(); }); b.dataset.mate = ""; parts.push(b);
      }
      if (S.n) parts.push(el("p", "sub", L(`지금까지 ${S.n}번 다녀옴`, `Visits so far: ${S.n}`)));
      frame(parts);
    }
    K.zooDay = { open, go, pick, end, queue, likes, ATTR, KINDS, get state() { return S; } };
  });
})();
