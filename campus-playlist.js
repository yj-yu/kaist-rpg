/* campus-playlist.js: 🎧 친구에게 플레이리스트 만들어 주기. 휴대폰 친구 탭. 한 주에 한 번, 우정 1단계 친구 하나가 부탁한다.
   - 친구가 상황(시험 전날 밤, 새벽 달리기, 비 오는 일요일, 버스 타고 멀리 가는 날)과 요즘 듣는 장르를 말한다.
   - 지어낸 노래 열둘에서 다섯 곡을 골라 순서대로 담는다. 노래마다 빠르기(1~5), 분위기, 장르가 있다.
   - 점수: 상황마다 빠르기 흐름(곡마다 바라는 빠르기)과의 차이 합으로 0~10, 분위기가 맞는 곡 수 0~5, 친구 장르 곡 2점씩 최대 4. 19점 만점.
     가장 좋은 목록 점수(12곡 중 다섯 순서 전수, 상황과 장르별 캐시)에서 1 안 모자라면 별 3, 5 안이면 별 2, 그 밖 별 1. 우정 +1/+2/+3(why playlist). 친구가 바로 들어 보고 답장한다.
   - score(sit, ids, fav) 순수 함수. 상황과 친구 장르는 주와 친구 id로 정해진다.
   이벤트 playlist {id, sit, score, best, stars, first}
   API: KRPG.playlist = {open(), ask(), send(ids), cur(), score, best, SONGS, SITS, state}  저장 "kaist.playlist.v1"  끄기 ?playlist=0, 시험 ?playlistany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]playlist=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.playlist.v1", ANY = /[?&]playlistany=1\b/.test(location.search), LEN = 5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const GENRES = { indie: ["인디", "Indie"], kpop: ["가요", "K-pop"], ballad: ["발라드", "Ballad"], rock: ["록", "Rock"], jazz: ["재즈", "Jazz"], hiphop: ["힙합", "Hip-hop"] };
  const MOODS = { calm: ["잔잔", "calm"], warm: ["따뜻", "warm"], sad: ["쓸쓸", "wistful"], bright: ["밝음", "bright"], hype: ["신남", "hype"] };
  // id, 제목, 부른 이(지어낸 팀), 빠르기, 분위기, 장르
  const SONGS = [
    ["s1", ["새벽 세 시의 형광펜", "Highlighter at 3 AM"], ["밤샘 클럽", "The All-Nighters"], 2, "calm", "indie"],
    ["s2", ["갑천 위 자전거", "Bike over the Gapcheon"], ["타슈 밴드", "Bikeshare Band"], 4, "bright", "kpop"],
    ["s3", ["우산 하나 둘이", "Two Under One Umbrella"], ["빗소리 공방", "Rain Workshop"], 1, "warm", "ballad"],
    ["s4", ["막차 질주", "Last Bus Sprint"], ["정류장 키즈", "Stop Kids"], 5, "hype", "rock"],
    ["s5", ["오리연못 블루스", "Duck Pond Blues"], ["거위 트리오", "Goose Trio"], 2, "sad", "jazz"],
    ["s6", ["학식 줄 랩", "Cafeteria Line Rap"], ["식권 크루", "Meal Ticket Crew"], 4, "hype", "hiphop"],
    ["s7", ["창문에 김 서린 날", "Fogged Window Day"], ["작은 방", "Small Room"], 1, "sad", "indie"],
    ["s8", ["첫 월급 돈가스", "First Paycheck Cutlet"], ["알바 연합", "Part-timers United"], 3, "bright", "kpop"],
    ["s9", ["별 보는 옥상", "Rooftop Stargazing"], ["망원경 동호회", "Telescope Club"], 2, "warm", "jazz"],
    ["s10", ["언덕 끝까지", "To the Top of the Hill"], ["숨찬 사람들", "Out of Breath"], 5, "bright", "rock"],
    ["s11", ["편지 쓰는 밤", "Letter-Writing Night"], ["우표 수집가", "Stamp Collectors"], 2, "warm", "ballad"],
    ["s12", ["버스 맨 뒷자리", "Back Seat of the Bus"], ["노선도", "Route Map"], 3, "calm", "hiphop"],
  ];
  // 상황: 빠르기 흐름, 맞는 분위기
  const SITS = {
    exam: [["시험 전날 밤", "the night before an exam"], [2, 2, 2, 2, 1], ["calm", "warm"], ["잔잔하게 쭉, 끝은 더 차분하게", "steady and gentle, even softer at the end"]],
    run: [["새벽 달리기", "a dawn run"], [3, 4, 4, 5, 5], ["hype", "bright"], ["몸 풀듯 시작해서 끝까지 끌어올리기", "start like a warm-up and build to the finish"]],
    rain: [["비 오는 일요일", "a rainy Sunday"], [2, 1, 2, 1, 2], ["calm", "sad", "warm"], ["빗소리처럼 느렸다 더 느렸다", "slow, then slower, like rain"]],
    trip: [["버스 타고 멀리 가는 날", "a long bus ride out of town"], [3, 4, 5, 4, 3], ["bright", "warm", "hype"], ["가운데서 가장 신나고 내릴 땐 가라앉게", "peak in the middle, settle down by the last stop"]],
  };
  const song = id => SONGS.find(s => s[0] === id);
  function score(sit, ids, fav) {
    const S_ = SITS[sit]; if (!S_ || ids.length !== LEN) return 0;
    const ss = ids.map(song); if (ss.some(x => !x) || new Set(ids).size !== LEN) return 0;
    const diff = ss.reduce((a, s, i) => a + Math.abs(s[3] - S_[1][i]), 0);
    const flow = Math.max(0, 10 - 2 * diff), mood = ss.filter(s => S_[2].includes(s[4])).length, genre = Math.min(4, 2 * ss.filter(s => s[5] === fav).length);
    return flow + mood + genre;
  }
  const BEST = {};
  function best(sit, fav) {
    const k = sit + ":" + fav; if (BEST[k] != null) return BEST[k];
    let b = 0; const ids = SONGS.map(s => s[0]), r = [];
    const P = () => { if (r.length === LEN) { const v = score(sit, r, fav); if (v > b) b = v; return; } for (const x of ids) if (!r.includes(x)) { r.push(x); P(); r.pop(); } };
    P(); return (BEST[k] = b);
  }
  const starsOf = (sc, b) => sc >= b - 1 ? 3 : sc >= b - 5 ? 2 : 1;
  let S = { week: null, n: 0, perfect: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const favOf = id => Object.keys(GENRES)[mix("pl" + id) % 6];
    function ask() {
      if (S.cur || S.week === wk()) return S.cur;
      const fs = friends(); if (!fs.length) return null;
      const id = fs[mix("plw" + wk()) % fs.length], sits = Object.keys(SITS), sit = sits[mix(wk() + id) % sits.length];
      S.cur = { id, sit, fav: favOf(id), week: wk() }; save(); return S.cur;
    }
    const cur = () => S.cur;
    function send(ids) {
      const c = S.cur; if (!c || !Array.isArray(ids) || ids.length !== LEN || new Set(ids).size !== LEN || ids.some(x => !song(x))) return null;
      const sc = score(c.sit, ids, c.fav), bst = best(c.sit, c.fav), st = starsOf(sc, bst);
      S.cur = null; S.week = c.week; S.n++; if (st === 3) S.perfect++;
      S.last = { day: d(), id: c.id, sit: c.sit, score: sc, best: bst, stars: st, ids }; save();
      K.bonds?.add?.(c.id, st, "playlist");
      K.rpg?.addXP?.(15 + st * 10, L("플레이리스트", "Playlist"));
      K.emit("playlist", { id: c.id, sit: c.sit, score: sc, best: bst, stars: st, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, picks = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "playlist"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎧 플레이리스트", "🎧 Playlist")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const line = s => `${L(s[1][0], s[1][1])} - ${L(s[2][0], s[2][1])}  ${"♪".repeat(s[3])} ${L(MOODS[s[4]][0], MOODS[s[4]][1])}, ${L(GENRES[s[5]][0], GENRES[s[5]][1])}`;
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      parts.push(el("p", "sub", L(`만들어 준 목록 ${S.n}개, 별 셋 ${S.perfect}번`, `${S.n} playlists made, ${S.perfect} three-star`)));
      const c = ask();
      if (!c) { parts.push(el("p", null, S.week === wk() ? L("이번 주 플레이리스트는 보냈어요.", "You've sent this week's playlist.") : L("친구가 생기면 노래를 골라 달라는 부탁이 와요.", "Once you have friends, they'll ask you for playlists."))); return frame(parts); }
      const sit = SITS[c.sit];
      parts.push(el("p", "letter", L(`${nm(c.id)}: "${sit[0][0]}에 들을 노래 다섯 곡만 골라 줘. 요즘 ${GENRES[c.fav][0]}에 꽂혔어."`, `${nm(c.id)}: "Pick me five songs for ${sit[0][1]}? I'm really into ${GENRES[c.fav][1]} lately."`)));
      parts.push(el("p", "sub", L(`흐름: ${sit[3][0]}. 곡 순서도 중요해요. ♪ 수가 빠르기예요.`, `Flow: ${sit[3][1]}. Order matters. The ♪ count is the tempo.`)));
      const pl = el("div");
      picks.forEach((id, i) => { const b = btn(`${i + 1}. ${line(song(id))}`, () => { picks.splice(i, 1); open(); }); b.dataset.slot = i; b.style.cssText += ";display:block;width:100%;text-align:left;margin:2px 0;background:#334155"; pl.append(b); });
      parts.push(pl);
      const lib = el("div");
      SONGS.filter(s => !picks.includes(s[0])).forEach(s => { const b = btn(line(s), () => { if (picks.length < LEN) picks.push(s[0]); open(); }); b.dataset.song = s[0]; b.style.cssText += ";display:block;width:100%;text-align:left;margin:2px 0;font-size:13px"; lib.append(b); });
      if (picks.length === LEN) {
        const go = btn(L("📤 보내기", "📤 Send"), () => {
          const z = send(picks.slice()); if (!z) return open(); picks = [];
          note = `${nm(z.id)}: ` + (z.stars === 3 ? L("\"와, 첫 곡부터 마지막 곡까지 딱이야. 이거 반복 재생 중.\"", "\"Wow, perfect from the first song to the last. It's on repeat.\"") : z.stars === 2 ? L("\"좋다! 중간에 하나만 바꿔 들을게.\"", "\"Nice! I'll just swap one in the middle.\"") : L("\"고마워! 음... 분위기가 좀 왔다 갔다 하는데, 그것도 재밌네.\"", "\"Thanks! Hmm, the mood jumps around a bit, but that's fun too.\"")) + L(` (${z.score}점, 가장 좋은 목록 ${z.best}점)`, ` (${z.score} pts, best possible ${z.best})`);
          open();
        }); go.dataset.go = "1"; parts.push(go);
      }
      parts.push(lib);
      frame(parts);
    }
    K.playlist = { open, ask, send, cur, score, best, SONGS, SITS, get state() { return S; } };
  });
})();
