/* campus-cat-stations.js: 교내 건물 뒤 덤불 옆 길고양이 급식소(작은 집, 밥그릇, 물그릇)와 가끔 앉아 있는 고양이.
   자리: 벽 밑 덤불 줄(K.foundationShrubs) 바깥 1.6m 빈 잔디에서 서로 120m 넘게 떨어진 곳 14군데. 위치와 고양이는 지어낸 것.
   고양이는 게임 시각 2시간 칸마다 급식소별로 있다 없다 하고(아침, 저녁에 더 자주), 털색은 치즈, 검정, 회색, 삼색 가운데 하나.
   집과 그릇 KaistProps.near 1개, 고양이 1개(인스턴스 색, 꼬리는 모양에 붙어 있어 움직이지 않음). E로 쓰다듬기, 하루 한 번 +3XP. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P) return;
  let tries = 0;
  const start = () => { if (!K.foundationShrubs) { if (tries++ < 30) setTimeout(start, 500); return; } build(K.foundationShrubs.shrubs); };
  setTimeout(start, 0);
  function build(shrubs) {
    const spots = [], rnd = P.rng(4.4, 9.9);
    const order = shrubs.map((s, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(a => shrubs[a[1]]);
    for (const s of order) {
      if (spots.length >= 14) break;
      if (!P.onCampus(K, s.x, s.z) || spots.some(o => (o.x - s.x) ** 2 + (o.z - s.z) ** 2 < 120 * 120)) continue;
      // 덤불에서 벽 반대쪽(건물에서 멀어지는 쪽)으로 1.6m
      let best = null;
      for (let k = 0; k < 8 && !best; k++) {
        const a = k / 8 * Math.PI * 2, x = s.x + Math.cos(a) * 1.6, z = s.z + Math.sin(a) * 1.6;
        if (!P.free(K, x, z) || K.roadAt(x, z) || P.crowded(K, x, z, 1.5)) continue;
        if (!P.free(K, x + Math.cos(a) * .8, z + Math.sin(a) * .8)) continue;
        best = { x, z, yaw: Math.atan2(Math.cos(a), Math.sin(a)) };
      }
      if (best) spots.push({ ...best, y: K.hAt(best.x, best.z) });
    }
    if (!spots.length) return;
    const house = P.build(add => {
      P.box(add, .55, .4, .5, 0, .2, -.15, "#b98a58");
      const roof = new T.CylinderGeometry(.36, .36, .58, 3); roof.rotateZ(Math.PI / 2); roof.rotateY(Math.PI / 2); roof.scale(1.35, .5, 1);
      add(roof.translate(0, .48, -.15), "#5a7f9a");
      P.box(add, .2, .2, .01, 0, .15, .105, "#2a1f16");
      for (const [x, c] of [[-.18, "#d8dcde"], [.18, "#4a8ad0"]]) {
        add(new T.CylinderGeometry(.09, .07, .05, 10).translate(x, .025, .3), c);
      }
      add(new T.CylinderGeometry(.075, .075, .02, 10).translate(-.18, .05, .3), "#8a5a34");
    });
    const cat = P.build(add => {
      const W = "#ffffff";
      const body = new T.SphereGeometry(.13, 8, 6); body.scale(1, .9, 1.45); add(body.translate(0, .14, 0), W);
      const head = new T.SphereGeometry(.085, 8, 6); add(head.translate(0, .27, .17), W);
      for (const x of [-.045, .045]) add(new T.ConeGeometry(.03, .06, 4).translate(x, .35, .17), W);
      for (const x of [-.035, .035]) add(new T.SphereGeometry(.012, 4, 3).translate(x, .29, .245), "#2a2a1a");
      const tail = new T.CylinderGeometry(.022, .016, .3, 5); tail.rotateX(1.2); add(tail.translate(.08, .08, -.28), W);
      for (const x of [-.06, .06]) add(new T.CylinderGeometry(.025, .025, .08, 5).translate(x, .04, .14), W);
    });
    const COATS = ["#e8a24a", "#2a2a2a", "#8f9499", "#f2eee6"];
    const cats = spots.map((s, i) => ({ x: s.x + Math.sin(s.yaw + .9) * .55, y: s.y, z: s.z + Math.cos(s.yaw + .9) * .55, yaw: s.yaw + 2.6 + i, color: COATS[i % 4], spot: s }));
    P.near(K, house, spots, { name: "campus-cat-houses", range: 90, lowRange: 60, shadow: false });
    // 고양이는 있다 없다 하므로 보일 때만 위치를 넣고 없으면 땅 밑으로
    const shown = cats.map(c => ({ ...c }));
    const catNear = P.near(K, cat, shown, { name: "campus-cats", range: 70, lowRange: 45, shadow: false });
    if (P.solid) P.solid(K, spots.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, hw: .3, hd: .3 })));
    const present = (i, slot) => { const h = K.clock ? K.clock.hour : 12, base = h >= 6 && h < 9 || h >= 17 && h < 21 ? .75 : .35; const r = P.rng(i * 97.3 + slot * 31.7, slot * 5.1); r(); r(); return r() < base; }; // 앞 몇 값은 씨앗이 작으면 늘 작아서 버린다
    let wait = 0, lastSlot = -1;
    const M = new T.Matrix4(), Z = new T.Matrix4().makeScale(0, 0, 0);
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0) return; wait = 1;
      const slot = Math.floor((K.clock ? K.clock.minutes : 0) / 120);
      if (slot === lastSlot) return; lastSlot = slot;
      shown.forEach((c, i) => { c.here = present(i, slot); c.m.copy(c.here ? cats[i].m || c.m : Z); });
      catNear.refill();
    });
    // 처음 행렬을 따로 남겨 두어 다시 나타날 때 쓴다
    shown.forEach((c, i) => { cats[i].m = c.m.clone(); });
    const KEY = "kaist.catStations.v1", today = () => new Date().toISOString().slice(0, 10);
    let petDay = ""; try { petDay = localStorage.getItem(KEY) || ""; } catch (e) {}
    const near = () => {
      const p = K.player && K.player.pos;
      if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
      const i = spots.findIndex(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 4);
      return i < 0 ? null : i;
    };
    const NAMES = [["치즈", "Cheese"], ["연탄", "Coal"], ["먼지", "Dusty"], ["삼색이", "Calico"]];
    const PURR = [
      ["{n}가 눈을 천천히 감았다 떠요. 허락이 떨어졌어요.", "{n} blinks slowly. Permission granted."],
      ["{n}가 손에 머리를 비비고는 그릇 쪽을 봐요. 밥 당번은 아니에요.", "{n} rubs your hand, then glances at the bowl. You are not on feeding duty."],
      ["{n}가 그르렁거려요. 과제 생각이 잠깐 사라져요.", "{n} purrs. Homework leaves your mind for a moment."]
    ];
    K.interactors = K.interactors || [];
    K.interactors.push({
      prompt() { const i = near(); return i === null ? null : shown[i].here ? L("고양이 쓰다듬기", "Pet the cat") : L("급식소 보기", "Look at the cat station"); },
      interact() {
        const i = near(); if (i === null) return false;
        if (!shown[i].here) { K.toast("🐾 " + L("밥그릇이 반쯤 비었어요. 고양이는 어디 갔는지 안 보여요. 저녁에 다시 와 볼까요.", "The bowl is half empty and no cat in sight. Maybe come back in the evening.")); return true; }
        const nm = NAMES[i % 4], line = PURR[(i + lastSlot) % PURR.length];
        const ko = nm[0], jong = (ko.charCodeAt(ko.length - 1) - 0xac00) % 28 > 0;
        let msg = "🐈 " + L(line[0].replace("{n}가", ko + (jong ? "이" : "가")), line[1].replace("{n}", nm[1]));
        if (petDay !== today()) { petDay = today(); try { localStorage.setItem(KEY, petDay); } catch (e) {} if (K.rpg) { K.rpg.addXP(3, L("고양이", "Campus cat")); msg += "  +3 XP"; } }
        K.toast(msg); K.emit && K.emit("propAction", { kind: "cat", i });
        return true;
      }
    });
    K.catStations = { spots, cats: shown };
  }
});
