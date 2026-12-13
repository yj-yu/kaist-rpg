/* campus-townvisit.js: 🚌 이웃이 캠퍼스에 놀러 온다. 시내 이웃(campus-townfolk.js)과 마음이 ❤️4 이상이면, 이번엔 이웃이 버스를 타고 KAIST로 온다.
   - 아흐레쯤마다 한 이웃이 "내일 오후 2~5시에 정문 정류장으로 갈게" 하고 연락한다. 그날 그 시간 정문 정류장 30m 안에서 만나
     이웃이 궁금해한 캠퍼스 두 곳(학생식당, 도서관, 창의학습관, 대강당, 본관, 오리연못 중 둘, 날과 이웃으로 정해짐)을 차례로 직접 걸어서 보여 준다.
   - 두 곳을 다 보여 주면 XP 60, 이웃 마음 +1(최대 5), 이웃이 한마디. 날이 바뀌도록 못 만나면 "다음에 또" 하고 끝(다음 연락까지 다시 아흐레).
   이벤트 townVisit {id, step: ask|meet|done|miss}
   API: KRPG.townVisit = {offer(id), state, SPOTS}  저장 "kaist.townvisit.v1"  끄기 ?townvisit=0, 시험 ?townvisitany=1(시간, 날 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]townvisit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const KEY = "kaist.townvisit.v1", ANY = /[?&]townvisitany=1\b/.test(location.search), GAP = 9;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 코드(없으면 좌표), 이름, 이웃이 하는 말
  const SPOTS = [
    ["N11", null, ["학생식당", "the cafeteria"], ["\"학생 밥값이 이거야? 우리 가게보다 싸네. 반찬도 넉넉하고.\"", "\"Student meals cost this? Cheaper than my place. Generous side dishes, too.\""]],
    ["E9", null, ["학술문화관 도서관", "the library"], ["\"책이 이렇게 많으면 어디서부터 읽나. 조용해서 나도 모르게 소곤거리게 되네.\"", "\"With this many books, where do you even start? It's so quiet I'm whispering.\""]],
    ["E11", null, ["창의학습관", "the Creative Learning Building"], ["\"칠판 대신 화면이네. 우리 때랑 공부하는 모양이 다르다.\"", "\"Screens instead of chalkboards. Studying looks different from my day.\""]],
    ["E15", null, ["대강당", "the auditorium"], ["\"여기서 졸업식을 하는구나. 그날 꽃 들고 와도 되지?\"", "\"So this is where graduation happens. Can I come with flowers that day?\""]],
    ["E14", null, ["본관", "the Main Building"], ["\"뉴스에서만 보던 건물이다. 사진 하나 찍어 줘.\"", "\"I've only seen this building on the news. Take a picture of me.\""]],
    [null, [140, 218], ["오리연못", "the duck pond"], ["\"거위가 우리 동네 반장님보다 당당하네. 여기 앉아서 좀 쉬자.\"", "\"These geese are bolder than our neighborhood captain. Let's sit a moment.\""]]
  ];
  let S = { last: -99, id: null, day: -1, step: 0, spots: [], k: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const folk = id => (K.townfolk?.list?.() || []).find(f => f.id === id);
    const fname = id => { const f = folk(id); return f ? L(f.name, f.en || f.name) : L("이웃", "Neighbor"); };
    const femo = id => folk(id)?.emoji || "🏘️";
    const heart = id => K.townfolk?.state?.heart?.[id] || 0;
    const ready = () => (K.townfolk?.list?.() || []).filter(f => heart(f.id) >= 4).map(f => f.id);
    const home = () => K.transit?.HOME || { x: 168.7, z: 540.8 };
    const bld = code => (K.buildings || []).find(B => B.b?.d === code);
    const spotOk = s => !s[0] || !!bld(s[0]);
    const nearSpot = (s, r) => {
      const p = K.player?.pos; if (!p) return false;
      if (!s[0]) return Math.hypot(p.x - s[1][0], p.z - s[1][1]) < r + 15;
      const B = bld(s[0]); if (!B) return false; const b = B.box;
      if (!b) return Math.hypot(p.x - B.c[0], p.z - B.c[1]) < r + 15;
      return Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[2]), Math.max(b[1] - p.z, 0, p.z - b[3])) < r;
    };
    const timeOk = () => ANY || (d() === S.day && h() >= 14 && h() < 17);
    function offer(id) {
      const list = ready(); id = id || list[mix(d() + ":tv") % (list.length || 1)]; if (!id || !folk(id)) return false;
      const ok = SPOTS.map((s, i) => i).filter(i => spotOk(SPOTS[i])); if (ok.length < 2) return false;
      const a = ok[mix(id + ":" + d()) % ok.length], rest = ok.filter(i => i !== a), b = rest[mix(d() + ":" + id) % rest.length];
      Object.assign(S, { last: d(), id, day: ANY ? d() : d() + 1, step: 1, spots: [a, b], k: 0 }); save();
      K.toast?.(`🚌 ${femo(id)} ${fname(id)}: ` + L(`"늘 내가 맞기만 했지. 내일 오후 2~5시에 버스 타고 KAIST 정문 정류장으로 갈게. ${jo(P(SPOTS[a][2]), "이랑", "랑")} ${P(SPOTS[b][2])} 구경시켜 줘."`, `"You always come to me. Tomorrow 2-5 p.m. I'll take the bus to the KAIST main gate stop. Show me ${P(SPOTS[a][2])} and ${P(SPOTS[b][2])}."`), true);
      K.emit("townVisit", { id, step: "ask" });
      return true;
    }
    function end(kind) {
      const id = S.id; S.step = 0; S.last = d(); save();
      if (kind === "done") {
        S.n++; save();
        K.townfolk?.heartUp?.(id, 1);
        K.rpg?.addXP?.(60, L("이웃의 캠퍼스 나들이", "A neighbor's campus visit"));
        K.toast?.(`🚌 ${femo(id)} ${fname(id)}: ` + L("\"학교 구경 잘했다. 다음엔 우리 동네에서 내가 대접할게. 버스 조심히 타.\"", "\"What a tour. Next time I'll treat you in my neighborhood. Safe ride home.\""), true);
      } else K.toast?.(`🚌 ${femo(id)} ${fname(id)}: ` + L("\"오늘은 길이 엇갈렸네. 다음에 또 갈게.\"", "\"We missed each other today. I'll come again.\""));
      K.emit("townVisit", { id, step: kind });
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < (ANY ? .4 : 1.5)) return; tick = 0;
      if (S.step) {
        if (!ANY && d() > S.day) return end("miss");
        if (S.step === 1) {
          if (!timeOk()) return;
          const H = home(), p = K.player?.pos;
          if (p && Math.hypot(p.x - H.x, p.z - H.z) < 30) { S.step = 2; save(); K.toast?.(`🚌 ${femo(S.id)} ${fname(S.id)}: ` + L(`"버스 잘 타고 왔어! 먼저 ${P(SPOTS[S.spots[0]][2])}부터 가 보자."`, `"Made it by bus! Let's start with ${P(SPOTS[S.spots[0]][2])}."`)); K.emit("townVisit", { id: S.id, step: "meet" }); }
          return;
        }
        const s = SPOTS[S.spots[S.k]];
        if (nearSpot(s, 15)) {
          K.toast?.(`${femo(S.id)} ${fname(S.id)}: ${P(s[3])}`, true);
          S.k++; save();
          if (S.k >= 2) end("done");
        }
        return;
      }
      if ((!ANY && d() - S.last < GAP) || !ready().length || document.querySelector("dialog[open]") || (!ANY && (h() < 9 || h() >= 21))) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.step) return null;
      const H = home();
      if (S.step === 1) return { ic: "🚌", color: "#26a69a", t: L(`${fname(S.id)} 마중`, `Meet ${fname(S.id)}`), m: L(`${S.day > d() ? "내일" : "오늘"} 14~17시, KAIST 정문 정류장`, `${S.day > d() ? "Tomorrow" : "Today"} 14:00-17:00, KAIST main gate stop`), x: H.x, z: H.z, later: !timeOk() };
      const s = SPOTS[S.spots[S.k]], B = s[0] && bld(s[0]);
      return { ic: "🗺️", color: "#26a69a", t: L(`${fname(S.id)}에게 캠퍼스 구경시켜 주기 ${S.k}/2`, `Show ${fname(S.id)} around campus ${S.k}/2`), m: L(`다음: ${P(s[2])}`, `Next: ${P(s[2])}`), x: B ? B.c[0] : s[1]?.[0], z: B ? B.c[1] : s[1]?.[1] };
    });
    K.townVisit = { offer, SPOTS, get state() { return S; } };
  });
})();
