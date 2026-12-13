/* campus-movie.js: 🎬 영화 보러 가기. 둔산 탄방, 유성 온천 동네(260m)의 영화관에서 10~24시, 하루 한 편.
   - 오늘 상영작은 다섯 장르 가운데 셋(날마다 바뀜, 제목은 지어낸 것). 자리는 14,000원, 영화 관람권(헌혈 기념품 등)이 있으면 한 자리는 공짜.
   - 친구를 데려가면 친구가 좋아하는 장르일 때 +4, 아니면 +2. 팝콘 맛(달콤, 짭짤, 반반)이 친구 입맛과 맞으면 +1.
   - 보고 나와서 이야기: 명장면, 결말 해석, 다음 영화 약속. 친구가 좋아하는 이야기 쪽이면 +1.
   이벤트 movie {genre, title, mate, liked, n, ticket}
   API: KRPG.movie = {open(), lineup(), watch(genre, mate, snack), talk(kind), favGenre(id), state}  저장 "kaist.movie.v1"  끄기 ?movie=0, 시험 ?movieany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]movie=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.movie.v1", ANY = /[?&]movieany=1\b/.test(location.search), PRICE = 14000;
  const PLACES = ["dunsan-tanbang", "yuseong-center"];
  // 장르: [아이콘, 이름, 제목 둘]
  const GENRES = {
    action: ["💥", ["액션", "Action"], [["마지막 셔틀을 잡아라", "Catch the Last Shuttle"], ["엑스포 다리 추격전", "The Expo Bridge Chase"]]],
    romance: ["💌", ["로맨스", "Romance"], [["갑천에 두고 온 우산", "The Umbrella Left by the River"], ["3월의 기숙사 엘리베이터", "Dorm Elevator in March"]]],
    horror: ["👻", ["공포", "Horror"], [["불 꺼진 실험실 4층", "Lab Floor Four, Lights Out"], ["새벽 세 시의 자판기", "The 3 a.m. Vending Machine"]]],
    anim: ["🐥", ["애니메이션", "Animation"], [["거위 꽥꽥 대모험", "The Great Goose Adventure"], ["별을 줍는 너구리", "The Raccoon Who Picked Up Stars"]]],
    docu: ["🎥", ["다큐멘터리", "Documentary"], [["한밭, 물길의 기억", "Hanbat: Memory of Streams"], ["로봇은 꿈을 꾸는가", "Do Robots Dream?"]]]
  };
  const GK = Object.keys(GENRES);
  const SNACK = { sweet: ["🍯 달콤 팝콘", "🍯 Sweet popcorn"], salty: ["🧂 짭짤 팝콘", "🧂 Salty popcorn"], half: ["🍿 반반 팝콘", "🍿 Half and half"] };
  const TALK = {
    scene: [["명장면 얘기하기", "Talk about the best scene"], ["\"그 장면에서 소름 돋았지?\"", "\"Didn't that scene give you chills?\""]],
    ending: [["결말 해석하기", "Unpack the ending"], ["\"마지막에 그거, 사실 꿈 아니었을까?\"", "\"That last bit, was it actually a dream?\""]],
    next: [["다음 영화 약속하기", "Plan the next movie"], ["\"다음 달에 속편 나오면 또 보자.\"", "\"Let's see the sequel next month.\""]]
  };
  let S = { day: -1, n: 0, seen: {}, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, seen: o.seen || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const near = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const where = () => ANY ? PLACES[0] : PLACES.find(near) || null;
    const openNow = () => ANY || (h() >= 10 && h() < 24);
    const favGenre = id => GK[mix("genre:" + id) % GK.length];
    const favSnack = id => ["sweet", "salty", "half"][mix("snack:" + id) % 3];
    const favTalk = id => Object.keys(TALK)[mix("talk:" + id) % 3];
    function lineup() {
      const r = mix("movie:" + d()), ks = GK.slice();
      for (let i = ks.length - 1; i > 0; i--) { const j = (r >>> i) % (i + 1); [ks[i], ks[j]] = [ks[j], ks[i]]; }
      return ks.slice(0, 3).map(g => ({ g, title: GENRES[g][2][(r >>> 7) % 2] }));
    }
    let R = null;
    function watch(genre, mate, snack) {
      const w = where();
      if (R || S.day === d() || !w || !openNow()) return null;
      const show = lineup().find(x => x.g === genre); if (!show) return null;
      if (mate && !friends().includes(mate)) mate = null;
      snack = SNACK[snack] ? snack : "half";
      const seats = mate ? 2 : 1, ticket = (K.bag?.state?.inv?.movie_ticket || 0) > 0;
      const cost = PRICE * (seats - (ticket ? 1 : 0));
      if (cost > 0 && !ANY && K.wallet && !K.wallet.spend?.(cost, L("영화표", "Movie tickets"))) return { broke: true };
      if (ticket) { const inv = K.bag.state.inv; inv.movie_ticket--; if (inv.movie_ticket <= 0) delete inv.movie_ticket; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(K.bag.state)); } catch (e) {} }
      const liked = !!mate && favGenre(mate) === genre, snackOk = !!mate && favSnack(mate) === snack;
      if (mate) K.bonds?.add?.(mate, (liked ? 4 : 2) + (snackOk ? 1 : 0), "movie");
      S.day = d(); S.n++; S.seen[genre] = (S.seen[genre] || 0) + 1; save();
      K.clock?.advance?.(120);
      K.life?.add?.("fun", 30); if (mate) K.life?.add?.("social", 15);
      K.rpg?.addXP?.(25, L("영화", "Movie"));
      R = { genre, title: show.title, mate: mate || null, liked, snack, snackOk, ticket, place: w };
      if (!mate) return finishSolo();
      return R;
    }
    function emitDone(extra) {
      const r = R; R = null;
      const ev = { genre: r.genre, title: P(r.title), mate: r.mate, liked: r.liked, snack: r.snack, snackOk: r.snackOk, n: S.n, ticket: r.ticket, ...extra };
      S.last = { genre: r.genre, mate: r.mate }; save();
      K.emit("movie", ev);
      return ev;
    }
    function finishSolo() { const r = { ...R }; emitDone({ talk: null }); return { ...r, solo: true }; }
    function talk(kind) {
      if (!R || !R.mate || !TALK[kind]) return null;
      const good = favTalk(R.mate) === kind;
      if (good) K.bonds?.add?.(R.mate, 1, "movie");
      const mate = R.mate;
      const ev = emitDone({ talk: kind, good });
      return { ...ev, mate, good };
    }
    let dialog = null, pick = { mate: null, snack: "half" };
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "movie"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎬 영화관", "🎬 Cinema"))];
      if (last) parts.push(last);
      if (R && R.mate) {
        parts.push(el("p", null, L(`불이 켜졌다. ${nm(R.mate)}, 기지개를 켠다. 무슨 얘기부터 할까?`, `The lights come up. ${nm(R.mate)} stretches. What do you talk about first?`)));
        for (const [k, T] of Object.entries(TALK)) { const b = btn(P(T[0]), () => { const r = talk(k); if (!r) return; const box = el("div"); box.append(el("p", null, P(T[1]))); const p = el("p", "say", r.good ? L(`${nm(r.mate)}: "내 말이! 나도 그 얘기 하고 싶었어."`, `${nm(r.mate)}: "Right?! I wanted to talk about that too."`) : L(`${nm(r.mate)}: "음, 그렇게도 볼 수 있겠다."`, `${nm(r.mate)}: "Hm, I guess you could see it that way."`)); p.id = "movie-done"; box.append(p); open(box); }); b.dataset.talk = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
      } else if (S.day === d()) parts.push(el("p", null, L("오늘은 한 편 봤어요. 눈이 좀 쉬어야 해요.", "You've seen one today. Give your eyes a rest.")));
      else if (!where()) parts.push(el("p", null, L("둔산 탄방이나 유성 온천 쪽 영화관에서 열어요. 10~24시.", "Open this at a cinema in Dunsan-Tanbang or Yuseong. 10:00-24:00.")));
      else if (!openNow()) parts.push(el("p", null, L("영화관은 10시에 문을 열어요.", "The cinema opens at 10:00.")));
      else {
        const tk = K.bag?.state?.inv?.movie_ticket || 0;
        parts.push(el("p", "sub", L(`자리 ${PRICE.toLocaleString()}원` + (tk ? `, 관람권 ${tk}장 있음(한 자리 공짜)` : ""), `${PRICE.toLocaleString()} won a seat` + (tk ? `, you have ${tk} ticket(s) (one seat free)` : ""))));
        const fs = friends();
        if (fs.length) {
          parts.push(el("p", "sub", L("같이 볼 친구", "Who's coming")));
          const fb = el("div"); fb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const id of fs.slice(0, 6)) { const b = btn(`${pick.mate === id ? "✅ " : ""}${emo(id)} ${nm(id)}`, () => { pick.mate = pick.mate === id ? null : id; open(); }); b.dataset.mate = id; fb.append(b); }
          parts.push(fb);
        }
        const sb = el("div"); sb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
        for (const [k, s] of Object.entries(SNACK)) { const b = btn(`${pick.snack === k ? "✅ " : ""}${P(s)}${pick.mate && K.friendNote?.known?.(pick.mate)?.snack === k ? " 💡" : ""}`, () => { pick.snack = k; open(); }); b.dataset.snack = k; sb.append(b); }
        parts.push(sb);
        parts.push(el("p", "sub", L("오늘 상영작", "Now showing")));
        for (const x of lineup()) {
          const G = GENRES[x.g];
          const tip = pick.mate && K.friendNote?.known?.(pick.mate)?.genre === x.g ? " 💡" : "";
          const b = btn(`${G[0]} ${P(x.title)} (${P(G[1])})${tip}`, () => {
            const r = watch(x.g, pick.mate, pick.snack);
            if (r?.broke) return K.toast?.(L("돈이 모자라요.", "Not enough money."));
            if (!r) return;
            pick = { mate: null, snack: "half" };
            if (r.solo) { const p = el("p", "say", L(`혼자 본 ${P(x.title)}. 엔딩 크레디트까지 다 봤다.`, `Watched ${P(x.title)} alone, all the way through the credits.`)); p.id = "movie-done"; return open(p); }
            open(el("p", "say", r.liked ? L(`${nm(r.mate)}, 영화 내내 눈을 못 뗐다.`, `${nm(r.mate)} couldn't look away the whole time.`) : L(`${nm(r.mate)}, 중간에 팝콘을 더 열심히 먹었다.`, `${nm(r.mate)} focused on the popcorn halfway through.`)));
          });
          b.dataset.genre = x.g; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
        }
      }
      frame(parts);
    }
    K.movie = { open, lineup, watch, talk, favGenre, favSnack, favTalk, get state() { return S; }, get run() { return R; } };
  });
})();
