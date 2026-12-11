/* campus-lostfound.js: 캠퍼스 분실물 찾아 주기. 하루(게임 날)마다 잃어버린 물건 셋이 건물 둘레에 떨어져 있다.
   - 물건 곁(2.5m)에서 E로 줍는다. 물건마다 주인이 있는 건물이 적혀 있고, 그 건물을 E로 살피면(visit 이벤트) 돌려준다.
   - 돌려줄 때마다 25 XP, 하루 셋을 다 돌려주면 30 XP 더. 미니맵에는 주운 물건의 주인 건물만 표시(K.lostfound.targets).
   - 물건은 이모지 스프라이트(공유 재질 아님, 최대 3개, 80m 안에서만 보임). 주인과 사연은 모두 지어낸 것.
   저장 localStorage "kaist.lostfound.v1" {day, got:{번호:1}, back:{번호:1}, total}
   API: KRPG.lostfound = {items(), pick(i), targets(), state}  끄기: ?lostfound=0 */
(function () {
  "use strict";
  if (/[?&]lostfound=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.lostfound.v1", PICK = 2.5, SHOW = 80;
  const THINGS = [
    { ic: "☂️", n: ["장우산", "Long umbrella"], note: ["손잡이에 이름표가 붙어 있다", "A name tag hangs from the handle"] },
    { ic: "🥤", n: ["텀블러", "Tumbler"], note: ["바닥에 연구실 이름 스티커가 있다", "A lab name sticker on the bottom"] },
    { ic: "🪪", n: ["학생증", "Student ID"], note: ["사진 속 얼굴이 몹시 긴장해 있다", "The face in the photo looks very nervous"] },
    { ic: "🔌", n: ["노트북 충전기", "Laptop charger"], note: ["선에 견출지로 주인 자리가 적혀 있다", "A label on the cord names its owner's desk"] },
    { ic: "📓", n: ["실험 노트", "Lab notebook"], note: ["첫 장에 '찾아 주시면 커피 삽니다'", "First page: 'Will buy coffee if found'"] },
    { ic: "🎧", n: ["무선 이어폰 케이스", "Earbud case"], note: ["케이스에 스티커가 잔뜩 붙어 있다", "Covered in stickers"] },
    { ic: "🧣", n: ["목도리", "Scarf"], note: ["누가 직접 뜬 것 같다", "Looks hand knitted"] },
    { ic: "🔑", n: ["열쇠 꾸러미", "Bundle of keys"], note: ["넙죽이 열쇠고리에 호실 번호가 있다", "A Neopjuki keychain with a room number"] },
    { ic: "📚", n: ["도서관 책", "Library book"], note: ["반납일이 오늘이다", "Due back today"] },
    { ic: "🧪", n: ["빈 시약병 상자", "Empty reagent box"], note: ["'절대 버리지 마시오'라고 적혀 있다", "Marked 'DO NOT THROW AWAY'"] }
  ];
  const fresh = () => ({ day: null, got: {}, back: {}, total: 0 });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.got && s.back) S = { ...fresh(), ...s }; } catch (e) {}
  const obj = w => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? "을" : "를"); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayNow = () => K.clock && Number.isFinite(K.clock.day) ? K.clock.day : Math.floor(Date.now() / 864e5);
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  K.onBuilt(function () {
    const T = K.T || window.THREE;
    const pool = (K.buildings || []).filter(B => B.b.in && B.b.d && /^[ENW]\d/.test(B.b.d));
    if (pool.length < 6) return;
    const bname = B => [B.b.d, (I18N.lang === "en" && B.b.en) || B.b.n].filter(Boolean).join(" ");
    let items = [], day = null;

    // 건물 바깥, 걸을 수 있는 자리 하나
    function spotNear(B, r) {
      for (let k = 0; k < 24; k++) {
        const a = r() * Math.PI * 2;
        for (let d = 6; d < 60; d += 3) {
          const x = B.c[0] + Math.sin(a) * d, z = B.c[1] + Math.cos(a) * d;
          if (K.buildingAt(x, z, true)) continue;
          if (K.nature?.inPond?.(x, z) != null) break;
          const e = K.distToBuilding ? K.distToBuilding(B, x, z) : 3;
          if (e > 1.5 && e < 8) return { x, z };
          break;
        }
      }
      return null;
    }
    function roll() {
      const d = dayNow(); if (day === d && items.length) return;
      day = d;
      if (S.day !== d) { S.day = d; S.got = {}; S.back = {}; save(); }
      const r = rng(d * 9973 + 41), list = pool.slice(), things = THINGS.slice();
      items = [];
      while (items.length < 3 && list.length > 2) {
        const at = list.splice(Math.floor(r() * list.length), 1)[0], owner = list.splice(Math.floor(r() * list.length), 1)[0];
        const p = spotNear(at, r); if (!p) continue;
        const th = things.splice(Math.floor(r() * things.length), 1)[0];
        items.push({ i: items.length, th, at, owner, x: p.x, z: p.z });
      }
      for (const sp of sprites) sp.visible = false;
    }

    // 스프라이트 셋
    const sprites = [0, 1, 2].map(() => { const sp = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); sp.scale.set(.75, .75, 1); sp.visible = false; sp.name = "lostfound"; K.scene.add(sp); return sp; });
    const texCache = new Map();
    const tex = ic => {
      if (texCache.has(ic)) return texCache.get(ic);
      const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
      g.font = "40px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ic, 32, 35);
      const t = new T.CanvasTexture(c); if ("colorSpace" in t) t.colorSpace = T.SRGBColorSpace; texCache.set(ic, t); return t;
    };
    let near = null, wait = 0, tt = 0;
    K.onFrame(dt => {
      tt += dt || .016; wait -= dt || .016;
      if (wait <= 0) {
        wait = .4; roll();
        const p = K.player?.pos; near = null;
        items.forEach((it, k) => {
          const sp = sprites[k], d = p ? Math.hypot(it.x - p.x, it.z - p.z) : 1e9, show = !S.got[it.i] && d < SHOW && !K.inside;
          sp.visible = show;
          if (show) { if (sp.material.map !== tex(it.th.ic)) { sp.material.map = tex(it.th.ic); sp.material.needsUpdate = true; } it.y = (K.walkHeightAt ? K.walkHeightAt(it.x, it.z) : K.hAt ? K.hAt(it.x, it.z) : 0); }
          if (show && d < PICK) near = it;
        });
      }
      items.forEach((it, k) => { const sp = sprites[k]; if (sp.visible) sp.position.set(it.x, (it.y || 0) + .55 + Math.sin(tt * 2 + k) * .08, it.z); });
    });

    function pick(i) {
      roll(); const it = items[i]; if (!it || S.got[it.i]) return false;
      S.got[it.i] = 1; save(); sprites[i].visible = false; near = null;
      K.toast?.(it.th.ic + " " + L(`${obj(it.th.n[0])} 주웠다. ${P(it.th.note)}. 주인은 ${bname(it.owner)}에 있다.`, `Picked up: ${P(it.th.n)}. ${P(it.th.note)}. The owner is at ${bname(it.owner)}.`), true);
      K.emit("lostPick", { i }); K.refreshGoals?.();
      return true;
    }
    K.on("visit", e => {
      const code = e?.B?.b?.d; if (!code) return; roll();
      for (const it of items) {
        if (!S.got[it.i] || S.back[it.i] || it.owner.b.d !== code) continue;
        S.back[it.i] = 1; S.total = (S.total | 0) + 1; save();
        K.rpg?.addXP?.(25, L("분실물 돌려주기", "Returned a lost item"));
        K.toast?.(it.th.ic + " " + L(`${obj(it.th.n[0])} 주인에게 돌려줬다. "정말 고마워요!"`, `Returned the ${P(it.th.n)}. "Thank you so much!"`));
        K.emit("lostReturn", { i: it.i });
        if (items.every(x => S.back[x.i])) { K.rpg?.addXP?.(30, L("오늘 분실물 모두 돌려줌", "All of today's lost items returned")); K.toast?.("🧺 " + L("오늘 분실물 셋을 모두 돌려줬다!", "All three lost items returned today!"), true); }
        K.refreshGoals?.();
      }
    });
    (K.interactors = K.interactors || []).push({
      priority: 1,
      prompt: () => (near ? near.th.ic + " " + L(P(near.th.n) + " 줍기", "Pick up " + P(near.th.n)) : null),
      interact: () => (near ? pick(near.i) : false)
    });
    // 목표판, 미니맵
    (K.goalHooks = K.goalHooks || []).push(() => {
      const it = items.find(x => S.got[x.i] && !S.back[x.i]); if (!it) return null;
      return { ic: it.th.ic, color: "#58b4a5", t: L("분실물 돌려주기", "Return a lost item"), m: bname(it.owner), x: it.owner.c[0], z: it.owner.c[1], place: bname(it.owner) };
    });
    (K.helpLines = K.helpLines || []).push(L("🧺 길에 떨어진 분실물을 E로 줍고 주인 건물에 가져다주기", "🧺 Pick up lost items with E and bring them to the owner's building"));
    K.lostfound = {
      items: () => (roll(), items.map(it => ({ i: it.i, ic: it.th.ic, x: it.x, z: it.z, at: it.at.b.d, owner: it.owner.b.d, got: !!S.got[it.i], back: !!S.back[it.i] }))),
      pick, targets: () => items.filter(x => S.got[x.i] && !S.back[x.i]).map(x => ({ x: x.owner.c[0], z: x.owner.c[1], ic: x.th.ic })),
      get near() { return near && near.i; }, get state() { return S; }
    };
  });
})();
