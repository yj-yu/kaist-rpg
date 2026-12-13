/* campus-yearcards.js: 🎍 연말 이웃 인사. 12월 20일부터 31일까지, 만난 적 있는 대전 동네 이웃(campus-townfolk, 마음 1 이상)에게 연말 카드를 직접 전한다.
   - 이웃 동네(260m)에서 9~20시. 카드 문구 셋 가운데 고른다: 그 이웃만을 위한 말(마음 +1, XP 30), 누구에게나 하는 인사(XP 10), 다른 이웃에게 맞는 말(웃음만).
   - 이웃마다 한 해에 한 번. 다섯 장 전하면 칭호. 목표판에는 남은 카드 수.
   이벤트 yearCard {id, fit, n, year}
   API: KRPG.yearCards = {open(), give(id, k), season(), lines(id), state}  저장 "kaist.yearcards.v1"  끄기 ?yearcards=0, 시험 ?cardsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]yearcards=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.yearcards.v1", ANY = /[?&]cardsany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 이웃(동네 id)마다 그 사람만을 위한 한 줄
  const MINE = {
    "yuseong-center": ["내년에도 족욕장 물이 딱 좋기를. 친구 데리고 또 갈게요.", "May the footbath water stay just right next year. I'll bring friends again."],
    noeun: ["올해 시장 과일 덕분에 기숙사가 향긋했어요. 내년에도 장사 잘되세요.", "Your market fruit made the dorm smell lovely this year. Wishing you a busy new year."],
    "doryong-sinseong": ["밤마다 연구단지 지켜 주셔서 고맙습니다. 따뜻한 겨울 보내세요.", "Thank you for guarding the research park every night. Stay warm this winter."],
    "gwanpyeong-jeonmin": ["공단 식당 제육 생각나서 또 갈 거예요. 주방 불 조심하세요.", "I'll be back for that spicy pork. Stay safe in the kitchen."],
    "dunsan-tanbang": ["문구점 형광펜 덕에 시험 넘겼어요. 내년에도 학생들 잘 부탁드려요.", "Your highlighters got me through exams. Take care of the students next year too."],
    "wolpyeong-galma": ["칼국수 한 그릇이 한 해를 버티게 했어요. 육수처럼 진한 새해 되세요.", "A bowl of your kalguksu kept me going all year. Have a new year as rich as your broth."],
    "doan-gwanjeo": ["호숫가 산책 반장님, 내년에도 한 바퀴 같이 돌아요.", "Walk captain, let's do another lap of the lake next year."],
    "daeheung-eunhaeng-seonhwa": ["헌책방에서 찾은 책이 올해 제일 좋은 선물이었어요.", "The book I found in your shop was the best gift of my year."],
    "station-market": ["떡집 김 오르는 거 보면 연말 같아요. 가래떡 많이 파세요.", "Steam from your rice-cake shop means year-end to me. Sell lots of garaetteok."],
    "yongjeon-gayang": ["매표소에서 늘 웃어 주셔서 고향 가는 길이 덜 외로웠어요.", "Your smile at the ticket window made the trip home less lonely."],
    "daedeok-songchon": ["동춘당 이야기 덕분에 대전이 더 좋아졌어요. 내년에 또 들려주세요.", "Your Dongchundang stories made me love Daejeon more. Tell me more next year."],
    "junggu-south": ["보문산 정상에서 본 대전, 내년에도 같이 봐요. 무릎 조심하세요.", "Let's see Daejeon from the top of Bomunsan again. Mind your knees."]
  };
  const ANYONE = ["새해 복 많이 받으세요. 건강하세요!", "Happy New Year! Stay healthy!"];
  let S = { year: 0, given: {}, n: 0, total: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || { year: 2026, month: 3, date: 2 }, h = () => K.clock?.hour ?? 12;
    const season = () => ANY || (cal().month === 12 && cal().date >= 20);
    const openNow = () => ANY || (h() >= 9 && h() < 20);
    const folk = () => (K.townfolk?.list?.() || []).filter(f => (K.townfolk.state?.heart?.[f.id] || 0) >= 1 && MINE[f.id]);
    const fname = f => L(f.name, f.en);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const roll = () => { const y = cal().year; if (S.year !== y) { S.year = y; S.given = {}; S.n = 0; save(); } };
    // 고를 것 셋: 0 그 사람 말, 1 누구에게나, 2 다른 이웃 말
    const lines = id => { const ids = Object.keys(MINE).filter(x => x !== id), other = ids[mix(cal().year + ":yc:" + id) % ids.length]; return [MINE[id], ANYONE, MINE[other]]; };
    function give(id, k) {
      roll();
      if (!season() || !openNow() || !MINE[id] || S.given[id] || !folk().some(f => f.id === id) || !nearHood(id) || ![0, 1, 2].includes(k)) return null;
      const fit = k === 0;
      S.given[id] = k + 1; S.n++; S.total++; save();
      if (fit) K.townfolk?.heartUp?.(id, 1);
      K.rpg?.addXP?.(fit ? 30 : k === 1 ? 10 : 5, L("연말 인사", "Year-end card"));
      K.life?.add?.("social", 6);
      K.emit("yearCard", { id, fit, n: S.n, year: S.year });
      return { fit, k };
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!season()) return null; roll();
      const left = folk().filter(f => !S.given[f.id]); if (!left.length) return null;
      const here = left.find(f => nearHood(f.id));
      if (here && openNow()) return { ic: "🎍", color: "#bc4749", t: L(`${fname(here)}께 연말 카드`, `Year-end card for ${here.en}`), m: L("눌러서 카드 전하기", "Tap to hand over the card"), go: () => open() };
      return { ic: "🎍", color: "#bc4749", t: L(`연말 이웃 인사 ${S.n}/${S.n + left.length}`, `Year-end cards ${S.n}/${S.n + left.length}`), m: L(`남은 동네: ${left.slice(0, 3).map(f => pname(f.id)).join(", ")}${left.length > 3 ? " 등" : ""}`, `Still to visit: ${left.slice(0, 3).map(f => pname(f.id)).join(", ")}${left.length > 3 ? ", ..." : ""}`), later: true };
    });
    let dialog = null;
    function open(last) {
      roll();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "yearcards"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🎍 연말 이웃 인사", "🎍 Year-end cards for neighbors"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      if (!season()) { parts.push(el("p", null, L("12월 20일부터 연말까지, 만난 동네 이웃에게 카드를 직접 전할 수 있어요.", "From December 20 to the end of the year, hand-deliver cards to neighbors you've met."))); return fin(); }
      const fs = folk();
      if (!fs.length) { parts.push(el("p", null, L("아직 카드를 전할 이웃이 없다. 버스로 동네에 내리면 이웃을 만날 수 있다.", "No neighbors to send cards to yet. Ride a bus into town to meet some."))); return fin(); }
      parts.push(el("p", "sub", L(`올해 전한 카드 ${S.n}장`, `Cards delivered this year: ${S.n}`)));
      const here = fs.find(f => !S.given[f.id] && nearHood(f.id) && openNow());
      for (const f of fs) parts.push(el("p", S.given[f.id] ? "say" : "sub", `${S.given[f.id] ? "✅" : "✉️"} ${f.emoji} ${fname(f)} (${pname(f.id)})`));
      if (!here) { parts.push(el("p", null, L("이웃 동네에 가서(9~20시) 직접 건네요.", "Go to a neighbor's area (9:00-20:00) to hand it over."))); return fin(); }
      parts.push(el("p", "say", L(`${here.emoji} ${fname(here)}께 드릴 카드에 뭐라고 쓸까?`, `${here.emoji} What will you write on the card for ${here.en}?`)));
      const ls = lines(here.id), sh = mix(S.year + ":yco:" + here.id) % 3;
      for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(`"${P(ls[k])}"`, () => {
        const r = give(here.id, k); if (!r) return open();
        const p = el("p", "say", r.fit ? L(`${here.emoji} ${fname(here)}: "어머, 이걸 기억했어? 냉장고에 붙여 놓을게." 마음이 한 칸 올랐다.`, `${here.emoji} ${here.en}: "Oh, you remembered that? This is going on my fridge." Their heart goes up a notch.`)
          : r.k === 1 ? L(`${here.emoji} ${fname(here)}: "고마워, 학생도 새해 복 많이 받아."`, `${here.emoji} ${here.en}: "Thank you, student. Happy New Year to you too."`)
          : L(`${here.emoji} ${fname(here)}, 카드를 읽고 고개를 갸웃하더니 웃음을 터뜨렸다. "이건 다른 사람 거 아니야?"`, `${here.emoji} ${here.en} reads the card, tilts their head, then bursts out laughing. "Isn't this meant for someone else?"`));
        p.id = "yearcards-done"; open(p);
      }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      fin();
    }
    K.yearCards = { open, give, season, lines, get state() { return S; } };
  });
})();
