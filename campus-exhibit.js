/* campus-exhibit.js: 🖼️ 대흥동 골목 갤러리 사진전. 창밖 사진첩(busphoto) 여덟 장을 넘게 모으면 원도심 갤러리 카페 주인이 벽 한 면을 빌려준다.
   - 대흥, 은행, 선화 동네(daeheung-eunhaeng-seonhwa) 정류장 300m 안, 11~20시. 벽 빌리는 값 20000원, 30일에 한 번.
   - 주제 하나(물가, 밤 불빛, 사람 사는 풍경)를 고르고 사진 다섯 장을 건다. 창밖 사진(동네, 낮이나 밤)과 가방 속 직접 찍은 사진(walkphoto_*)을 쓸 수 있다.
     주제에 맞는 사진 15점, 서로 다른 동네 5점, 직접 찍은 사진은 어느 주제든 12점. 100점 만점.
   - 다음 날 14~18시 여는 날: 점수만큼 손님이 오고 방명록이 남는다. 친구(우정 1단계 이상) 셋까지 와서 우정 +1(why "exhibit").
   이벤트 exhibit {step: "hang"|"open", score, theme, guests, mates, ids, best, n}
   API: KRPG.exhibit = {open(), photos(), hang(theme, keys), opening(), THEMES, state}  저장 "kaist.exhibit.v1"  끄기 ?exhibit=0, 시험 ?exhibitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]exhibit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.exhibit.v1", ANY = /[?&]exhibitany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", FEE = 20000, NEED = 8, PICK = 5, GAP = 30;
  // 창밖 사진 꼬리표: 동네:낮밤 → water, light, people
  const TAGS = {
    "wolpyeong-galma:0": ["water", "people"], "wolpyeong-galma:1": ["water", "light"], "doan-gwanjeo:0": ["water"], "doan-gwanjeo:1": ["water", "light"],
    "doryong-sinseong:1": ["water", "light"], "daedeok-songchon:0": ["water"], "noeun:0": ["people"], "daeheung-eunhaeng-seonhwa:0": ["people"],
    "station-market:0": ["people"], "station-market:1": ["people", "light"], "junggu-south:1": ["people"], "yongjeon-gayang:0": ["people"]
  };
  const THEMES = [["water", "🌊", ["물가", "By the water"]], ["light", "🌃", ["밤 불빛", "Night lights"]], ["people", "🧍", ["사람 사는 풍경", "Where people live"]]];
  const BOOK = [
    ["\"버스 창으로 이런 게 보였구나. 내일 출근길엔 창밖을 봐야겠다.\"", "\"So this is what's out the bus window. I'll look outside on my commute tomorrow.\""],
    ["\"우리 동네가 여기 걸려 있네요. 괜히 뿌듯.\"", "\"My neighborhood is on the wall. Weirdly proud.\""],
    ["\"사진마다 시간이 다르게 흐르는 것 같아요.\"", "\"Time seems to flow differently in each photo.\""],
    ["\"학생 작가님 사인 받아 갑니다.\"", "\"Getting the student artist's autograph.\""],
    ["\"밤 사진 앞에서 한참 서 있었어요.\"", "\"I stood in front of the night shot for a long time.\""]
  ];
  let S = { last: -99, n: 0, best: 0, show: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("대흥동", "Daeheung-dong");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const openNow = () => ANY || (h() >= 11 && h() < 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    // 걸 수 있는 사진: {key, ic, label, hood, own}
    function photos() {
      const out = [], got = K.busPhoto?.state?.got || {}, inv = K.bag?.state?.inv || {}, I = K.bag?.ITEMS || {};
      for (const k of Object.keys(got)) { const [hood, b] = k.split(":"); out.push({ key: "bus:" + k, ic: b === "1" ? "🌙" : "☀️", label: (K.transit?.nameOf?.(hood) || hood) + (b === "1" ? L(" 밤", " night") : L(" 낮", " day")), hood, tags: TAGS[k] || [], own: false }); }
      for (const id of Object.keys(inv)) if (/^walkphoto_/.test(id) && inv[id] > 0) out.push({ key: "own:" + id, ic: I[id]?.ic || "🖼️", label: I[id] ? P(I[id].n) : id, hood: id, tags: [], own: true });
      return out;
    }
    const busCount = () => Object.keys(K.busPhoto?.state?.got || {}).length;
    const ready = () => ANY || busCount() >= NEED;
    function scoreOf(theme, list) {
      let s = 0; const hoods = new Set();
      for (const p of list) { s += p.own ? 12 : p.tags.includes(theme) ? 15 : 0; if (!hoods.has(p.hood)) { hoods.add(p.hood); s += 5; } }
      return Math.min(100, s);
    }
    function hang(theme, keys) {
      if (S.show || d() - S.last < GAP || !ready() || !near() || !openNow() || !THEMES.some(t => t[0] === theme)) return null;
      const all = photos(), list = [...new Set(keys || [])].map(k => all.find(p => p.key === k)).filter(Boolean);
      if (list.length !== PICK) return null;
      if (K.wallet && !K.wallet.spend(FEE, L("갤러리 벽 대여", "Gallery wall rental"))) return { broke: true };
      const score = scoreOf(theme, list);
      S.show = { theme, keys: list.map(p => p.key), labels: list.map(p => p.ic + " " + p.label), score, day: d() + 1 }; S.last = d(); save();
      K.emit("exhibit", { step: "hang", score, theme, guests: 0, mates: 0, best: S.best, n: S.n });
      K.refreshGoals?.();
      return { score, day: S.show.day };
    }
    const openingNow = () => S.show && (ANY || (d() === S.show.day && h() >= 14 && h() < 18));
    function opening() {
      const c = S.show; if (!c || !openingNow() || !near()) return null;
      const mates = friends().sort((a, b) => mix(a + ":ex" + c.day) - mix(b + ":ex" + c.day)).slice(0, 3);
      mates.forEach(id => K.bonds?.add?.(id, 1, "exhibit"));
      const guests = 10 + c.score;
      S.show = null; S.n++; S.best = Math.max(S.best, c.score); save();
      K.clock?.advance?.(120);
      K.rpg?.addXP?.(40 + c.score, L("골목 갤러리 사진전", "Alley gallery photo show"));
      K.life?.add?.("social", 20); K.life?.add?.("fun", 15);
      const book = [0, 1, 2].map(i => P(BOOK[(mix(`${d()}:${i}`) + i) % BOOK.length]));
      K.emit("exhibit", { step: "open", score: c.score, theme: c.theme, guests, mates: mates.length, ids: mates, best: S.best, n: S.n });
      K.refreshGoals?.();
      return { guests, mates, book, score: c.score };
    }
    // 마감: 여는 날을 놓치면 주인이 사진을 잘 보관해 두었다가 돌려준다
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.show && !ANY && (d() > S.show.day || (d() === S.show.day && h() >= 18))) {
        S.show = null; save();
        K.toast?.("🖼️ " + L("갤러리 주인: \"여는 날 안 와서 서운했어요. 사진은 사흘 걸어 뒀어요.\"", "Gallery owner: \"We missed you at the opening. The photos hung for three days.\""), true);
      }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.show) return null;
      return { ic: "🖼️", color: "#c49a6c", t: L("내 사진전 여는 날", "My photo show opening"), m: L("14~18시, 원도심 골목 갤러리", "14:00-18:00, downtown alley gallery"), go: () => open(), later: d() < S.show.day };
    });

    let dialog = null, theme = "water", picks = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "exhibit"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🖼️ 골목 갤러리 사진전", "🖼️ Alley gallery photo show")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      const parts = [];
      if (msg) { const m = el("p", "say", msg); m.id = "exhibit-say"; parts.push(m); }
      if (S.show) {
        parts.push(el("p", null, L(`${P(THEMES.find(t => t[0] === S.show.theme)[2])} 전시가 걸려 있다.`, `Your "${P(THEMES.find(t => t[0] === S.show.theme)[2])}" show is up.`)));
        parts.push(el("p", "sub", S.show.labels.join(", ")));
        if (openingNow() && near()) { const b = btn(L("🥂 여는 날 손님 맞기", "🥂 Welcome opening guests"), () => { const r = opening(); if (r) open(L(`손님 ${r.guests}명이 다녀갔다.`, `${r.guests} guests came by.`) + (r.mates.length ? L(` 친구 ${r.mates.map(nm).join(", ")}, 꽃 한 송이씩 들고 왔다.`, ` Friends came with flowers: ${r.mates.map(nm).join(", ")}.`) : "") + " " + L("방명록: ", "Guestbook: ") + r.book.join(" / ")); }); b.id = "exhibit-opening"; parts.push(b); }
        else parts.push(el("p", null, L("여는 날은 다음 날 14~18시예요.", "The opening is tomorrow, 14:00-18:00.")));
      } else if (!ready()) parts.push(el("p", null, L(`갤러리 주인: "버스 창밖 사진이 ${NEED}장쯤 모이면 벽 한 면 내줄게요." (지금 ${busCount()}장)`, `Gallery owner: "Once you have about ${NEED} bus-window photos, I'll lend you a wall." (now ${busCount()})`)));
      else if (!near()) parts.push(el("p", null, L(`${pname()} 골목 갤러리 카페에서 열어요. 11~20시.`, `At the alley gallery cafe in ${pname()}. 11:00-20:00.`)));
      else if (!openNow()) parts.push(el("p", null, L("갤러리는 11~20시에 열어요.", "The gallery is open 11:00-20:00.")));
      else if (d() - S.last < GAP) parts.push(el("p", null, L(`다음 전시는 ${GAP - (d() - S.last)}일 뒤에 걸 수 있어요.`, `Next show possible in ${GAP - (d() - S.last)} days.`)));
      else {
        parts.push(el("p", null, L(`벽 한 면, ${FEE}원. 주제 하나와 사진 ${PICK}장을 골라요. 주제에 맞고 동네가 겹치지 않을수록 좋아요.`, `One wall, ₩${FEE}. Pick a theme and ${PICK} photos. Fit the theme and vary the neighborhoods.`)));
        const tr = el("div"); THEMES.forEach(t => { const b = btn((theme === t[0] ? "● " : "") + t[1] + " " + P(t[2]), () => { theme = t[0]; open(); }); b.dataset.theme = t[0]; tr.append(b); }); parts.push(tr);
        const all = photos(); picks = picks.filter(k => all.some(p => p.key === k));
        const pr = el("div"); all.forEach(p => { const on = picks.includes(p.key); const b = btn((on ? "✅ " : "") + p.ic + " " + p.label, () => { if (on) picks = picks.filter(k => k !== p.key); else if (picks.length < PICK) picks.push(p.key); open(); }); b.dataset.photo = p.key; pr.append(b); }); parts.push(pr);
        parts.push(el("p", "sub", L(`고른 사진 ${picks.length}/${PICK}`, `${picks.length}/${PICK} selected`)));
        const go = btn(L("🔨 전시 걸기", "🔨 Hang the show"), () => { const r = hang(theme, picks); if (r?.broke) return open(L("지갑이 모자라다.", "Not enough money.")); if (r) { picks = []; open(L(`액자를 다 걸었다. 갤러리 주인이 "${r.score >= 80 ? "이거 잘 팔리겠는데요" : r.score >= 50 ? "느낌 좋네요" : "소박하고 좋아요"}" 한다.`, `All framed and hung. The owner says, "${r.score >= 80 ? "These could sell" : r.score >= 50 ? "Nice feel" : "Simple, I like it"}."`)); } });
        go.id = "exhibit-hang"; go.disabled = picks.length !== PICK; parts.push(go);
      }
      parts.push(el("p", "sub", L(`전시 ${S.n}번, 최고 ${S.best}점`, `${S.n} shows, best ${S.best}`)));
      frame(parts);
    }
    K.exhibit = { open, photos, hang, opening, THEMES, get state() { return S; } };
  });
})();
