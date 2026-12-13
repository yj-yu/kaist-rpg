/* campus-fountainshow.js: ⛲ 엑스포 다리 음악분수(게임 속 행사, 실제 일정과 무관). 도룡 동네(doryong-sinseong, 260m)에서 금, 토, 일 20시와 21시에 20분씩.
   - 쇼 시간에 그 동네에 있으면 목표판에 '분수쇼 보기'. 친구 하나(우정 1+)를 고르면 같이 본다. 곡은 그날 날짜로 셋 중 하나.
   - 같이 보면 우정 +4(그 친구와 처음이면 +6), 혼자면 기분 +. XP 20. 하루 한 번.
   이벤트 fountainShow {mate, song}
   API: KRPG.fountainShow = {open(), watch(mate), on(), state}  저장 "kaist.fountainshow.v1"  끄기 ?fountainshow=0, 시험 ?fountainany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fountainshow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.fountainshow.v1", ANY = /[?&]fountainany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  let S = { day: -1, n: 0, with: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SONGS = [
    [["🎻 느린 왈츠", "🎻 A slow waltz"], ["물줄기가 천천히 원을 그리며 돈다. 다리 위 조명이 물빛을 따라 색을 바꾼다.", "Jets of water turn in slow circles. The bridge lights change color with the spray."]],
    [["🥁 신나는 행진곡", "🥁 An upbeat march"], ["북소리에 맞춰 물기둥이 한 줄씩 솟는다. 앞줄 아이들이 박자에 맞춰 뛴다.", "Water columns shoot up row by row with the drums. Kids in front jump to the beat."]],
    [["🎹 옛날 가요", "🎹 An old pop ballad"], ["벤치의 어르신들이 따라 부른다. 마지막 물줄기가 가장 높이 솟을 때 박수가 터진다.", "Older folks on the benches sing along. Applause erupts as the last jet climbs highest."]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 20, wd = () => K.clock?.calendar?.weekday ?? 5;
    const wet = () => { const k = K.weather?.kind; return k === "rain" || k === "snow"; };
    const on = () => ANY || !wet() && ((wd() === 5 || wd() === 6 || wd() === 0) && ((h() >= 20 && h() < 20 + 1 / 3) || (h() >= 21 && h() < 21 + 1 / 3)));
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const song = () => SONGS[d() % SONGS.length];
    function watch(mate) {
      if (S.day === d() || !near() || !on()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const first = mate && !S.with[mate], n = mate ? (first ? 6 : 4) : 0;
      S.day = d(); S.n++; if (mate) S.with[mate] = (S.with[mate] || 0) + 1; save();
      if (mate) K.bonds?.add?.(mate, n, "fountainShow");
      K.rpg?.addXP?.(20, L("엑스포 음악분수", "Expo music fountain")); K.life?.add?.("fun", 15);
      K.clock?.advance?.(20);
      K.emit("fountainShow", { mate, song: d() % SONGS.length });
      return { mate, n, s: song() };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fountainshow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("⛲ 엑스포 다리 음악분수", "⛲ Expo Bridge Music Fountain"));
    function open() {
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 쇼는 이미 봤어요.", "You've seen today's show."))); return frame(parts); }
      if (!ANY && wet()) { parts.push(el("p", null, L("비, 눈 오는 날엔 분수 쇼를 쉬어요.", "No fountain show on rainy or snowy days."))); return frame(parts); }
      if (!near() || !on()) { parts.push(el("p", null, L(`${pname()} 동네에서 금, 토, 일 저녁 8시와 9시에 20분씩 해요.`, `In ${pname()}, Fri to Sun at 8 and 9 p.m., 20 minutes each.`))); return frame(parts); }
      parts.push(el("p", null, L(`오늘 곡은 ${P(song()[0])}. 누구랑 볼까?`, `Tonight: ${P(song()[0])}. Who are you watching with?`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      const go = (id) => { const r = watch(id); if (!r) return; const ps = [title(), el("p", null, P(r.s[1]))]; if (r.mate) ps.push(el("p", null, L(`${nm(r.mate)}: "이런 거 같이 보니까 좋다. 다음 주에도 올래?" 우정 +${r.n}`, `${nm(r.mate)}: "Watching this together is nice. Come again next week?" +${r.n} friendship`))); else ps.push(el("p", null, L("혼자 봐도 나쁘지 않다. 물안개가 얼굴에 시원하게 닿는다.", "Not bad alone either. The mist feels cool on your face."))); const h3 = el("h3", null, "✨"); h3.id = "fountain-done"; ps.push(h3); frame(ps); };
      for (const id of friends().slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => go(id)); b.dataset.mate = id; box.append(b); }
      const solo = btn(L("🙋 혼자 보기", "🙋 Watch alone"), () => go(null)); solo.dataset.mate = "";
      parts.push(box, solo); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => !ANY && S.day !== d() && on() && near() ? { ic: "⛲", color: "#5aa0d0", t: L("엑스포 음악분수 시작", "Music fountain starting"), m: L("지금 20분 동안", "Next 20 minutes"), go: () => open() } : null);
    K.fountainShow = { open, watch, on, get state() { return S; } };
  });
})();
