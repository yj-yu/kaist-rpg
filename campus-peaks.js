/* campus-peaks.js: 🏔️ 대전 산 도장. 보문산(campus-hike.js) 말고도 동네마다 가까운 산 다섯에 오른다. 정상마다 도장 하나, 산마다 날마다 한 번.
   - 계족산(대덕 송촌), 식장산(대전역 시장), 구봉산(도안 관저), 수통골 도덕봉(유성), 우산봉(노은). 그 동네 300m 안에서 7~14시에 출발, 비, 눈 오는 날은 쉼.
   - 들머리 안내판이 오늘 따라갈 리본 색을 알려 준다(날마다 바뀜). 갈림길 셋에서 그 색 리본이 묶인 길을 고른다. 다른 길은 20분 헤맨다. 17시를 넘기면 내려온다.
   - 정상에 오르면 도장과 XP, 친구(우정 1단계 이상)와 가면 우정 +2(why "peaks"). 보문산까지 여섯 도장을 다 모으면 칭호.
   이벤트 peak {id, mate, lost, ok}
   API: KRPG.peaks = {open(), go(id, mate), fork(pick), ribbon(id), stamps(), PEAKS, state}  저장 "kaist.peaks.v1"  끄기 ?peaks=0, 시험 ?peaksany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]peaks=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.peaks.v1", ANY = /[?&]peaksany=1\b/.test(location.search), LOST = 20, LEG = 40;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const PEAKS = {
    gyejok: { hood: "daedeok-songchon", n: ["계족산", "Gyejoksan"], top: ["산성 돌담 위로 대청호 쪽 산줄기가 겹겹이 보인다.", "From the fortress wall, ridges roll toward Daecheong Lake."] },
    sikjang: { hood: "station-market", n: ["식장산", "Sikjangsan"], top: ["전망대에서 대전역과 원도심 지붕이 한눈에 들어온다.", "From the lookout, Daejeon Station and the old downtown roofs fit in one glance."] },
    gubong: { hood: "doan-gwanjeo", n: ["구봉산", "Gubongsan"], top: ["바위 봉우리 아래로 갑천이 구불구불 흐른다.", "Below the rocky peaks, the Gapcheon winds along."] },
    dodeok: { hood: "yuseong-center", n: ["수통골 도덕봉", "Dodeokbong, Sutonggol"], top: ["계곡 물소리가 꼭대기까지 따라 올라왔다.", "The sound of the valley stream followed you all the way up."] },
    usan: { hood: "noeun", n: ["우산봉", "Usanbong"], top: ["북쪽으로 세종 쪽 들판이, 남쪽으로 노은 아파트가 보인다.", "Fields toward Sejong to the north, Noeun apartments to the south."] }
  };
  const PK = Object.keys(PEAKS);
  const RIB = { red: ["빨간", "red", "#e63946"], yellow: ["노란", "yellow", "#f4d35e"], blue: ["파란", "blue", "#4ea8de"], white: ["하얀", "white", "#e9ecef"] };
  const RK = Object.keys(RIB);
  // 갈림길 생김새(길 셋)
  const FORKS = [
    [["바위 옆 오르막", "Uphill past the boulder"], ["계곡 쪽 내리막", "Down toward the stream"], ["소나무 사이 평지", "Flat path through the pines"]],
    [["나무 계단", "Wooden stairs"], ["흙길 지그재그", "Dirt switchbacks"], ["능선 쪽 샛길", "Side path to the ridge"]],
    [["밧줄 잡는 바윗길", "Rock path with a rope"], ["둘레길 표지 쪽", "Toward the loop-trail sign"], ["헬기장 쪽 넓은 길", "Wide path toward the helipad"]]
  ];
  let S = { got: {}, day: {}, cur: null, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {}, day: o.day || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 10;
    const placeOf = id => (K.transit?.places?.() || []).find(p => p.id === PEAKS[id].hood);
    const nearPeak = () => { if (ANY) return PK.filter(id => S.day[id] !== d()); const p = K.player?.pos; if (!p) return []; return PK.filter(id => { const q = placeOf(id); return q && Math.hypot(q.x - p.x, q.z - p.z) < 300 && S.day[id] !== d(); }); };
    const wet = () => !ANY && /rain|snow/.test(K.weather?.kind || "");
    const openNow = () => ANY || (h() >= 7 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const ribbon = id => RK[mix(`rib:${d()}:${id}`) % RK.length];
    // 갈림길 i에서 리본이 묶인 길(0~2)과 다른 길에 묶인 다른 색
    const forkAt = (id, i) => { const h = mix(`pf:${d()}:${id}:${i}`), right = h % 3, others = RK.filter(r => r !== ribbon(id)); return { right, ribs: [0, 1, 2].map(k => k === right ? ribbon(id) : others[(h >>> (4 + k * 3)) % others.length]) }; };
    const stamps = () => ({ ...S.got, bomun: (K.hike?.state?.top || 0) > 0 ? 1 : 0 });
    function go(id, mate) {
      if (S.cur || !PEAKS[id] || !nearPeak().includes(id) || !openNow() || wet()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      S.cur = { id, mate: mate || null, i: 0, lost: 0 }; save(); return S.cur;
    }
    function fork(pick) {
      const c = S.cur; if (!c || !(pick >= 0 && pick < 3)) return null;
      const f = forkAt(c.id, c.i), ok = pick === f.right;
      K.clock?.advance?.(ok ? LEG : LEG + LOST); if (!ok) c.lost++;
      if (!ANY && h() >= 17) { S.cur = null; S.day[c.id] = d(); S.n++; save(); K.emit("peak", { id: c.id, mate: c.mate, lost: c.lost, ok: false }); K.refreshGoals?.(); return { ok, end: true, top: false }; }
      if (ok) c.i++;
      if (c.i < 3) { save(); return { ok }; }
      const first = !S.got[c.id];
      S.got[c.id] = (S.got[c.id] || 0) + 1; S.day[c.id] = d(); S.cur = null; S.n++; save();
      if (c.mate) K.bonds?.add?.(c.mate, 2, "peaks");
      K.life?.add?.("fun", 10); K.life?.add?.("energy", -12);
      K.rpg?.addXP?.((first ? 60 : 25) - c.lost * 5, L("대전 산 정상", "Daejeon summit"));
      K.emit("peak", { id: c.id, mate: c.mate, lost: c.lost, ok: true });
      if (Object.values(stamps()).filter(Boolean).length === 6 && first) K.toast?.(L("🏔️ 대전 산 도장 여섯을 다 모았다!", "🏔️ All six Daejeon summit stamps collected!"), true);
      K.refreshGoals?.();
      return { ok, end: true, top: true, first };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "peaks"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏔️ 대전 산 도장", "🏔️ Daejeon summit stamps")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    const rib = k => `🎀${L(RIB[k][0], RIB[k][1])}`;
    function open(msg) {
      const parts = []; if (msg) for (const m of [].concat(msg)) parts.push(el("p", "say", m));
      const c = S.cur;
      if (c) {
        const f = forkAt(c.id, c.i);
        parts.push(el("p", null, L(`${P(PEAKS[c.id].n)} 갈림길 ${c.i + 1}/3. 오늘 따라갈 리본: ${rib(ribbon(c.id))}`, `${P(PEAKS[c.id].n)} fork ${c.i + 1}/3. Today's ribbon: ${rib(ribbon(c.id))}`)));
        FORKS[c.i].forEach((x, k) => opt(parts, `${P(x)}  (${L(`나뭇가지에 ${RIB[f.ribs[k]][0]} 리본`, `${RIB[f.ribs[k]][1]} ribbon on a branch`)})`, "fork", k, () => {
          const id = c.id, mate = c.mate, r = fork(k); if (!r) return open();
          if (r.end) return open(r.top ? [P(PEAKS[id].top), L(`📮 ${P(PEAKS[id].n)} 정상 도장 쾅!`, `📮 ${P(PEAKS[id].n)} summit stamp!`) + (mate ? L(` ${jo(nm(mate), "이", "가")} 인증 사진을 찍어 줬다.`, ` ${nm(mate)} took your summit photo.`) : "")] : L("해가 기운다. 오늘은 여기서 내려가자.", "The sun is sinking. Time to head down."));
          open(r.ok ? L("리본을 따라 한참 올랐다.", "You climbed a while, following the ribbons.") : L("리본 색이 달랐다. 20분을 헤매다 돌아왔다.", "Wrong ribbon color. Twenty minutes lost before you doubled back."));
        }));
        return frame(parts);
      }
      const st = stamps();
      parts.push(el("p", "sub", [...PK.map(id => `${st[id] ? "📮" : "⬜"} ${P(PEAKS[id].n)}`), `${st.bomun ? "📮" : "⬜"} ${L("보문산", "Bomunsan")}`].join("  ")));
      const here = nearPeak();
      if (!here.length || !openNow() || wet()) { parts.push(el("p", null, L("산 가까운 동네(송촌, 대전역, 관저, 유성, 노은)에서 7~14시에 출발해요(비, 눈 오는 날 빼고). 산마다 하루 한 번.", "Start from a neighborhood near a mountain (Songchon, Daejeon Station, Gwanjeo, Yuseong, Noeun), 7:00-14:00, except in rain or snow. Once a day per mountain."))); return frame(parts); }
      const id = here[0], fs = friends();
      parts.push(el("p", null, L(`${P(PEAKS[id].n)} 들머리 안내판: "오늘은 ${RIB[ribbon(id)][0]} 리본을 따라가세요."`, `${P(PEAKS[id].n)} trailhead sign: "Follow the ${RIB[ribbon(id)][1]} ribbons today."`)));
      opt(parts, L("🥾 혼자 오르기", "🥾 Climb alone"), "mate", "", () => { go(id); open(); });
      for (const f of fs.slice(0, 5)) opt(parts, L(`🥾 ${jo(nm(f), "과", "와")} 함께 오르기`, `🥾 Climb with ${nm(f)}`), "mate", f, () => { go(id, f); open(); });
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur ? { ic: "🏔️", color: "#588157", t: L(`${P(PEAKS[S.cur.id].n)} 오르는 중`, `Climbing ${P(PEAKS[S.cur.id].n)}`), m: L(`갈림길 ${S.cur.i + 1}/3`, `Fork ${S.cur.i + 1}/3`), go: () => open() } : null);
    K.peaks = { open, go, fork, ribbon, forkAt, stamps, PEAKS, get state() { return S; } };
  });
})();
